/**
 * Lanyard API Proxy for Vercel
 * - Allows visitors from regions where Discord / Lanyard are blocked (e.g., RU without VPN)
 *   to load Discord presence through Vercel's edge network.
 * - Strictly validates Discord snowflake IDs and caches responses at the edge.
 */

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 60;              // max requests per IP per window
const SNOWFLAKE_RE = /^\d{17,20}$/;
const UPSTREAM_TIMEOUT_MS = 8000;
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

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { id } = req.query || {};
    if (typeof id !== 'string' || !SNOWFLAKE_RE.test(id)) {
        return res.status(400).json({ error: 'Invalid or missing Discord user id' });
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
        const lanyardUrl = `https://api.lanyard.rest/v1/users/${encodeURIComponent(id)}`;
        const response = await fetch(lanyardUrl, {
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
        });

        if (!response.ok) {
            return res.status(response.status).json({ error: 'Lanyard API error' });
        }

        const data = await response.json();
        if (!data || !data.success || !data.data) {
            return res.status(502).json({ error: 'Invalid Lanyard response' });
        }

        res.setHeader('Cache-Control', 'public, max-age=10, s-maxage=15, stale-while-revalidate=30');
        return res.status(200).json(data);
    } catch (error) {
        console.error('Lanyard proxy error:', error);
        return res.status(502).json({ error: 'Upstream unavailable' });
    }
}
