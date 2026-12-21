/**
 * Discord & Spotify Image Asset Proxy for Vercel
 * - Allows visitors from regions where Discord CDN is blocked to load avatars,
 *   avatar decorations, guild badges, activity icons, and Spotify cover art.
 * - Enforces a strict HTTPS hostname allowlist, safe image Content-Type check
 *   (excluding SVG), redirect validation, size cap, and edge caching.
 */

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 120;             // max image requests per IP per window
const MAX_URL_LENGTH = 512;
const MAX_BYTES = 5 * 1024 * 1024;      // 5 MB hard cap
const MAX_REDIRECTS = 2;
const UPSTREAM_TIMEOUT_MS = 8000;
const ALLOWED_HOSTS = new Set([
    'cdn.discordapp.com',
    'media.discordapp.net',
    'i.scdn.co'
]);
const ALLOWED_IMAGE_TYPE_RE = /^image\/(png|jpeg|jpg|webp|gif|avif)(\s*;|$)/i;
const ipBuckets = new Map();

function getClientIp(req) {
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.length > 0) return realIp;

    const vercelFwd = req.headers['x-vercel-forwarded-for'];
    if (typeof vercelFwd === 'string' && vercelFwd.length > 0) {
        return vercelFwd.split(',').pop().trim();
    }

    const fwd = req.headers['x-forwarded-for'];
    if (typeof fwd === 'string' && fwd.length > 0) {
        return fwd.split(',').pop().trim();
    }

    return req.socket?.remoteAddress || 'unknown';
}

function rateLimit(ip) {
    const now = Date.now();
    const entry = ipBuckets.get(ip);

    if (!entry || now - entry.windowStart >= RATE_LIMIT_WINDOW_MS) {
        ipBuckets.set(ip, { windowStart: now, count: 1 });
        return { allowed: true, remaining: RATE_LIMIT_MAX - 1, resetMs: RATE_LIMIT_WINDOW_MS };
    }

    entry.count += 1;
    const remaining = Math.max(0, RATE_LIMIT_MAX - entry.count);
    const resetMs = RATE_LIMIT_WINDOW_MS - (now - entry.windowStart);
    return { allowed: entry.count <= RATE_LIMIT_MAX, remaining, resetMs };
}

function pruneBuckets() {
    const now = Date.now();
    for (const [ip, entry] of ipBuckets) {
        if (now - entry.windowStart >= RATE_LIMIT_WINDOW_MS * 5) {
            ipBuckets.delete(ip);
        }
    }
}

function parseAllowedAssetUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.length > MAX_URL_LENGTH) {
        return null;
    }

    try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol !== 'https:') return null;
        if (parsed.username || parsed.password || parsed.port) return null;
        if (!ALLOWED_HOSTS.has(parsed.hostname)) return null;
        return parsed;
    } catch {
        return null;
    }
}

async function fetchAllowedImage(initialUrl) {
    let currentUrl = initialUrl;

    for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects += 1) {
        const response = await fetch(currentUrl.href, {
            redirect: 'manual',
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
        });

        if (response.status >= 300 && response.status < 400) {
            const location = response.headers.get('location');
            if (!location || redirects === MAX_REDIRECTS) {
                return { errorStatus: 502, error: 'Too many redirects' };
            }
            const nextUrl = parseAllowedAssetUrl(new URL(location, currentUrl).href);
            if (!nextUrl) {
                return { errorStatus: 403, error: 'Redirect target not allowed' };
            }
            currentUrl = nextUrl;
            continue;
        }

        return { response };
    }

    return { errorStatus: 502, error: 'Too many redirects' };
}

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { url } = req.query || {};
    const targetUrl = parseAllowedAssetUrl(url);
    if (!targetUrl) {
        return res.status(400).json({ error: 'Invalid or disallowed asset url' });
    }

    const ip = getClientIp(req);
    const { allowed, remaining, resetMs } = rateLimit(ip);
    res.setHeader('X-RateLimit-Limit', String(RATE_LIMIT_MAX));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(resetMs / 1000)));

    if (!allowed) {
        res.setHeader('Retry-After', String(Math.ceil(resetMs / 1000)));
        return res.status(429).json({ error: 'Rate limit exceeded' });
    }

    if (ipBuckets.size > 1000) pruneBuckets();

    try {
        const result = await fetchAllowedImage(targetUrl);
        if (result.errorStatus) {
            return res.status(result.errorStatus).json({ error: result.error });
        }

        const { response } = result;
        if (!response.ok) {
            return res.status(response.status).json({ error: 'Asset fetch failed' });
        }

        const contentType = response.headers.get('content-type') || '';
        if (!ALLOWED_IMAGE_TYPE_RE.test(contentType)) {
            return res.status(415).json({ error: 'Unsupported media type' });
        }

        const declaredLength = Number(response.headers.get('content-length') || 0);
        if (declaredLength > MAX_BYTES) {
            return res.status(413).json({ error: 'Asset too large' });
        }

        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer.byteLength > MAX_BYTES) {
            return res.status(413).json({ error: 'Asset too large' });
        }

        const buffer = Buffer.from(arrayBuffer);
        res.setHeader('Content-Type', contentType.split(';')[0].trim());
        res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000');
        return res.status(200).send(buffer);
    } catch (error) {
        console.error('Discord asset proxy error:', error);
        return res.status(502).json({ error: 'Upstream unavailable' });
    }
}
