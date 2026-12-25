const CONFIG = window.CONFIG || {};
const DISCORD_ID = CONFIG.discord?.user_id || "";
const LISTENBRAINZ_USERNAME = CONFIG.listenbrainz?.username || "";

// Detect mobile immediately (before any init functions)
const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry/i.test(navigator.userAgent);
const prefersReducedMotion = (window.MyBioSystem && window.MyBioSystem.prefersReducedMotion)
    ? window.MyBioSystem.prefersReducedMotion
    : () => (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

const overlay = document.getElementById('overlay');
const mainContainer = document.getElementById('main-container');
const videoBg = document.getElementById('video-bg');

let entered = false;
let catalogProjects = [];
const catalogState = {
    query: '',
    view: 'grid',
    expanded: new Set(),
    switchTimer: null
};
const specCopyTimers = new WeakMap();
const PROJECT_STATUS_PRESETS = {
    active: { color: '#4ade80', label: 'ACTIVE' },
    beta: { color: '#fbbf24', label: 'BETA' },
    wip: { color: '#38bdf8', label: 'WIP' },
    soon: { color: '#c084fc', label: 'SOON' },
    paused: { color: '#fb923c', label: 'PAUSED' },
    maintenance: { color: '#f59e0b', label: 'MAINTENANCE' },
    broken: { color: '#f87171', label: 'OFFLINE' },
    down: { color: '#f87171', label: 'OFFLINE' },
    offline: { color: '#f87171', label: 'OFFLINE' },
    private: { color: '#a1a1aa', label: 'PRIVATE' },
    archived: { color: '#71717a', label: 'ARCHIVE' }
};

// Initialize Services
initConfig();
initSourceCodeLink();
initCursor(); // Apply custom cursor
initClickEffect(); // Apply click effect
initTechStats(); // Load specs immediately
initDiscordCard();
initMusicCopyButton();

// --- SYSTEM ENTRY ---
overlay.addEventListener('click', async () => {
    if (entered) return;
    entered = true;
    initCursorTrail();
    initBackgroundVideo();

    if (isMobileDevice) {
        const card = document.querySelector('.glass-card');
        if (card) {
            // Destroy vanilla-tilt if it exists
            if (card.vanillaTilt) {
                card.vanillaTilt.destroy();
            }
            // Also remove data-tilt attributes to prevent re-initialization
            card.removeAttribute('data-tilt');
        }
    }

    overlay.style.opacity = '0';

    setTimeout(() => {
        overlay.style.display = 'none';
        mainContainer.classList.remove('hidden');

        try { initTypewriter(); } catch (_error) { /* Optional enhancement: retain the main page flow. */ }
        try { setGreeting(); } catch (_error) { /* Optional enhancement: retain the main page flow. */ }
        try { updateListenBrainz(); } catch (_error) { /* Optional enhancement: retain the main page flow. */ }
        try { initSpotlight(); } catch (_error) { /* Optional enhancement: retain the main page flow. */ }
        initTooltips();
        initProjectsPopup();

        setTimeout(() => {
            document.body.classList.add('intro-finished');
        }, 1200);
    }, 800);
});

// --- SPOTLIGHT ---
function initSpotlight() {
    const card = document.querySelector('.glass-card');
    if (!card) return;
    card.addEventListener('mousemove', (e) => {
        if (isMobileDevice) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--y', `${e.clientY - rect.top}px`);
    });
}

// --- TECH STATS ---
function initTechStats() {
    // Load system specs from config for mobile popup
    const specs = CONFIG.system_specs;
    if (specs) {
        // Mobile Popup Specs
        const mobileCpuEl = document.getElementById('mobile-spec-cpu');
        const mobileGpuEl = document.getElementById('mobile-spec-gpu');
        const mobileRamEl = document.getElementById('mobile-spec-ram');
        const mobileStorageEl = document.getElementById('mobile-spec-storage');

        if (mobileCpuEl) mobileCpuEl.textContent = specs.cpu;
        if (mobileGpuEl) mobileGpuEl.textContent = specs.gpu;
        if (mobileRamEl) mobileRamEl.textContent = specs.ram;
        if (mobileStorageEl) mobileStorageEl.textContent = specs.storage;

        // Platform
        const platformEl = document.getElementById('mobile-spec-platform');
        if (platformEl && specs.platform) platformEl.textContent = specs.platform;
    }

    // Specs popup functionality
    const mobileSpecsBtn = document.getElementById('mobile-specs-btn');
    const mobileSpecsPopup = document.getElementById('mobile-specs-popup');
    const mobileSpecsContent = document.getElementById('mobile-specs-content');
    const closeSpecsPopup = document.getElementById('close-specs-popup');

    if (mobileSpecsBtn && mobileSpecsPopup) {
        const replaySpecsAnimation = () => {
            const items = mobileSpecsContent.querySelectorAll('.spec-card, .spec-copy-all');
            items.forEach((el, index) => {
                el.classList.remove('modal-item-in');
                el.style.setProperty('--item-delay', `${index * 40}ms`);
                void el.offsetWidth;
                el.classList.add('modal-item-in');
            });
        };

        const openPopup = () => {
            mobileSpecsPopup.classList.remove('opacity-0', 'pointer-events-none');
            mobileSpecsContent.classList.remove('scale-95');
            mobileSpecsContent.classList.add('scale-100');
            mobileSpecsBtn.setAttribute('aria-expanded', 'true');
            mobileSpecsContent.setAttribute('tabindex', '-1');
            replaySpecsAnimation();
            requestAnimationFrame(() => closeSpecsPopup.focus());
        };

        const closePopup = () => {
            mobileSpecsPopup.classList.add('opacity-0', 'pointer-events-none');
            mobileSpecsContent.classList.add('scale-95');
            mobileSpecsContent.classList.remove('scale-100');
            mobileSpecsBtn.setAttribute('aria-expanded', 'false');
            mobileSpecsBtn.focus();
        };

        mobileSpecsBtn.setAttribute('aria-haspopup', 'dialog');
        mobileSpecsBtn.setAttribute('aria-expanded', 'false');
        mobileSpecsBtn.addEventListener('click', () => {
            animateClick(mobileSpecsBtn);
            openPopup();
        });
        closeSpecsPopup.addEventListener('click', closePopup);
        mobileSpecsPopup.addEventListener('click', (e) => {
            if (e.target === mobileSpecsPopup) closePopup();
        });
        mobileSpecsContent.querySelectorAll('[data-copy-spec]').forEach((button) => {
            button.addEventListener('click', () => copySpec(button.dataset.copySpec, button));
        });

        const copyAllButton = document.getElementById('copy-all-specs');
        if (copyAllButton) {
            copyAllButton.addEventListener('click', () => {
                animateClick(copyAllButton);
                copyAllSpecs(copyAllButton);
            });
        }

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !mobileSpecsPopup.classList.contains('pointer-events-none')) {
                closePopup();
                mobileSpecsBtn.focus();
            }
        });
    }
}

// --- LISTENBRAINZ INTEGRATION ---
let lastSongName = "";
let lastIsPlaying = null;
let playingCounter = 0;
let hasCurrentTrack = false;
let isFetchingMusic = false;

// --- ALBUM ART API HELPERS (Deezer via Vercel API, MusicBrainz, iTunes) ---

// Deezer API - via Vercel serverless function (no CORS issues)
async function searchDeezerArt(artist, track) {
    const query = `${artist} ${track}`;

    try {
        // Use Vercel API route for Deezer (no CORS issues)
        const res = await fetch(`/api/deezer?q=${encodeURIComponent(query)}`);
        if (!res.ok) return null;

        const data = await res.json();
        if (data.data && data.data.length > 0) {
            const album = data.data[0].album;
            if (album && album.cover_xl) {
                return album.cover_xl; // Highest quality (up to 1000x1000)
            }
            if (album && album.cover_big) {
                return album.cover_big; // 500x500
            }
        }
    } catch (_error) { /* Optional enhancement: retain the main page flow. */ }
    return null;
}

// MusicBrainz API + Cover Art Archive - supports CORS.
// Note: browsers silently ignore a custom User-Agent header on fetch (RFC 7230 forbidden
// header), so MusicBrainz only sees the browser's UA. The previous "User-Agent" override
// was dead code; we omit it now.
async function searchMusicBrainzArt(artist, track) {
    try {
        const query = `artist:"${artist}" AND recording:"${track}"`;
        const res = await fetch(`https://musicbrainz.org/ws/2/recording/?query=${encodeURIComponent(query)}&fmt=json&limit=1`);
        if (!res.ok) return null;
        const data = await res.json();

        if (data.recordings && data.recordings.length > 0) {
            const recording = data.recordings[0];

            if (recording.releases && recording.releases.length > 0) {
                const releaseId = recording.releases[0].id;
                const coverRes = await fetch(`https://coverartarchive.org/release/${releaseId}`);
                if (coverRes.ok) {
                    const coverData = await coverRes.json();
                    if (coverData.images && coverData.images.length > 0) {
                        const frontCover = coverData.images.find(img => img.front) || coverData.images[0];
                        if (frontCover.thumbnails && frontCover.thumbnails.large) {
                            return frontCover.thumbnails.large;
                        }
                        if (frontCover.image) {
                            return frontCover.image;
                        }
                    }
                }
            }
        }
    } catch (_error) { /* Optional enhancement: retain the main page flow. */ }
    return null;
}

// iTunes API - supports CORS
async function searchiTunesArt(artist, track) {
    try {
        const query = `${artist} ${track}`;
        const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=1`);
        if (!res.ok) return null;
        const data = await res.json();
        if (data.results && data.results.length > 0 && data.results[0].artworkUrl100) {
            // Bump thumbnail (100x100bb / 100x100-99) to a larger variant when possible
            return data.results[0].artworkUrl100.replace(/100x100([-a-z0-9]*)\.(jpg|png|webp)/i, '600x600$1.$2');
        }
    } catch (_error) { /* Optional enhancement: retain the main page flow. */ }
    return null;
}

// In-memory cache: avoid re-fetching album art for tracks we already resolved this session.
const albumArtCache = new Map();
const ALBUM_ART_CACHE_MAX = 100;
function artCacheKey(artist, track) {
    return `${(artist || '').toLowerCase().trim()}::${(track || '').toLowerCase().trim()}`;
}
function rememberArt(key, url) {
    if (!key) return;
    if (albumArtCache.size >= ALBUM_ART_CACHE_MAX) {
        const firstKey = albumArtCache.keys().next().value;
        if (firstKey !== undefined) albumArtCache.delete(firstKey);
    }
    albumArtCache.set(key, url);
}

// Try all sources in order of quality with timeout
async function findBestArt(artist, track, lastFmImage) {
    const key = artCacheKey(artist, track);
    if (key && albumArtCache.has(key)) {
        return albumArtCache.get(key) || lastFmImage || "";
    }

    const timeout = (ms) => new Promise(resolve => setTimeout(() => resolve(null), ms));
    const tryWithTimeout = async (fn, ms = 2000) => {
        try {
            return await Promise.race([fn(), timeout(ms)]);
        } catch {
            return null;
        }
    };

    let result =
        await tryWithTimeout(() => searchDeezerArt(artist, track), 2000) ||
        await tryWithTimeout(() => searchMusicBrainzArt(artist, track), 3000) ||
        await tryWithTimeout(() => searchiTunesArt(artist, track), 2000) ||
        lastFmImage ||
        "";

    rememberArt(key, result);
    return result;
}

async function updateListenBrainz() {
    if (isFetchingMusic) return;

    const songTitleEl = document.getElementById('fm-song-title');
    const artistEl = document.getElementById('fm-artist');
    const artEl = document.getElementById('fm-art');
    const statusEl = document.getElementById('fm-status');
    const linkEl = document.getElementById('fm-link');
    const songLinkEl = document.getElementById('fm-song-link');
    const infoContainer = document.getElementById('fm-info');

    if (!songTitleEl) return;

    const setStatus = (text, isPlaying = false) => {
        if (!statusEl) return;
        statusEl.textContent = text;
        statusEl.className = isPlaying
            ? "text-[10px] font-bold text-green-500 uppercase tracking-wider leading-none truncate animate-pulse smooth-all"
            : "text-[10px] font-bold text-neutral-500 uppercase tracking-wider leading-none truncate smooth-all";
    };

    if (!LISTENBRAINZ_USERNAME) {
        setStatus("UNAVAILABLE");
        songTitleEl.textContent = "Not configured";
        artistEl.textContent = "Set ListenBrainz username";
        hasCurrentTrack = false;
        return;
    }

    const encodedUser = encodeURIComponent(LISTENBRAINZ_USERNAME);
    const profileUrl = `https://listenbrainz.org/user/${encodedUser}/`;
    const playingNowUrl = `https://api.listenbrainz.org/1/user/${encodedUser}/playing-now`;
    const recentListensUrl = `https://api.listenbrainz.org/1/user/${encodedUser}/listens?count=1`;

    isFetchingMusic = true;
    try {
        let listen = null;
        let rawIsPlaying = false;

        const playingNowRes = await fetch(playingNowUrl, { cache: 'no-store' });
        if (!playingNowRes.ok) {
            throw new Error(`ListenBrainz playing-now HTTP ${playingNowRes.status}`);
        }
        const playingNowData = await playingNowRes.json();
        const playingList = playingNowData?.payload?.listens;

        // ListenBrainz can return payload.playing_now = true even when listens is empty.
        if (Array.isArray(playingList) && playingList.length > 0) {
            listen = playingList[0];
            rawIsPlaying = true;
        } else {
            const recentRes = await fetch(recentListensUrl, { cache: 'no-store' });
            if (!recentRes.ok) {
                throw new Error(`ListenBrainz listens HTTP ${recentRes.status}`);
            }
            const recentData = await recentRes.json();
            const recentList = recentData?.payload?.listens;
            if (Array.isArray(recentList) && recentList.length > 0) {
                listen = recentList[0];
            }
        }

        if (!listen || !listen.track_metadata) {
            if (!hasCurrentTrack) {
                lastIsPlaying = null;
                setStatus("NO SCROBBLES YET");
                songTitleEl.textContent = "No tracks yet";
                artistEl.textContent = "Waiting for listens";
                if (songLinkEl) songLinkEl.href = profileUrl;
                if (linkEl) linkEl.href = profileUrl;
            }
            return;
        }

        const metadata = listen.track_metadata;
        const currentSongName = metadata.track_name || "Unknown Track";
        const currentArtist = metadata.artist_name || "Unknown Artist";
        hasCurrentTrack = true;

        // Anti-flicker logic
        let finalIsPlaying = rawIsPlaying;

        if (rawIsPlaying) {
            playingCounter = 0;
            finalIsPlaying = true;
        } else if (lastIsPlaying === true) {
            playingCounter++;
            finalIsPlaying = playingCounter < 4;
        }

        // Cache key combines artist + title so two tracks with the same title don't collide.
        const currentTrackKey = `${currentArtist}::${currentSongName}`;
        if (lastSongName !== currentTrackKey) {
            lastSongName = currentTrackKey;
            playingCounter = 0;

            // Fade out for smooth transition
            infoContainer.style.opacity = '0';
            artEl.style.opacity = '0';

            const caaReleaseMbid = metadata.mbid_mapping?.caa_release_mbid;
            const artCandidate = caaReleaseMbid
                ? `https://coverartarchive.org/release/${encodeURIComponent(caaReleaseMbid)}/front-500`
                : null;

            setTimeout(() => {
                // Show text with smooth animation
                songTitleEl.textContent = currentSongName;
                artistEl.textContent = currentArtist;
                const vkSearchUrl = `https://vk.com/audio?q=${encodeURIComponent(currentSongName + " " + currentArtist)}`;
                if (songLinkEl) songLinkEl.href = vkSearchUrl;
                if (linkEl) linkEl.href = vkSearchUrl;
                infoContainer.style.opacity = '1';

                // Search for art in background
                findBestArt(currentArtist, currentSongName, artCandidate).then(finalArtUrl => {
                    if (finalArtUrl && lastSongName === currentTrackKey) {
                        artEl.src = finalArtUrl;
                        artEl.onload = () => { artEl.style.opacity = '1'; };
                    }
                });
            }, 200);
        }

        if (lastIsPlaying !== finalIsPlaying) {
            lastIsPlaying = finalIsPlaying;
            if (finalIsPlaying) {
                setStatus("LISTENING NOW", true);
            } else {
                setStatus("LAST LISTENED TRACK", false);
            }
        }

    } catch (error) {
        console.error("ListenBrainz Error:", error);
        if (!hasCurrentTrack) {
            setStatus("UNAVAILABLE");
            songTitleEl.textContent = "Could not load";
            artistEl.textContent = "ListenBrainz unavailable";
            if (songLinkEl) songLinkEl.href = profileUrl;
            if (linkEl) linkEl.href = profileUrl;
        }
    } finally {
        isFetchingMusic = false;
    }
}

// ListenBrainz polling. Pauses when the tab is hidden so we don't waste requests or battery.
const LISTENBRAINZ_POLL_MS = 15000;
let musicPollTimer = null;
function startMusicPolling() {
    if (musicPollTimer != null) return;
    musicPollTimer = setInterval(updateListenBrainz, LISTENBRAINZ_POLL_MS);
}
function stopMusicPolling() {
    if (musicPollTimer == null) return;
    clearInterval(musicPollTimer);
    musicPollTimer = null;
}
// Don't kick off the first request or the interval at all when the tab is opened
// hidden (e.g. ctrl-click, restored session). visibilitychange will start polling
// the moment the user actually looks at the page.
if (document.visibilityState !== 'hidden') {
    updateListenBrainz();
    startMusicPolling();
}
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        stopMusicPolling();
    } else {
        updateListenBrainz();
        startMusicPolling();
    }
});

// --- DISCORD INTEGRATION (LANYARD VIA VERCEL PROXY) ---
let discordTimer = null;
const discordPublicBadgeMap = [
    { flag: 1 << 0, title: 'Discord Staff', icon: 'fa-solid fa-staff-snake', className: 'staff' },
    { flag: 1 << 1, title: 'Partnered Server Owner', icon: 'fa-solid fa-handshake-angle', className: 'partner' },
    { flag: 1 << 2, title: 'HypeSquad Events', icon: 'fa-solid fa-bolt', className: 'hypesquad' },
    { flag: 1 << 3, title: 'Bug Hunter Level 1', icon: 'fa-solid fa-bug', className: 'bug-hunter' },
    { flag: 1 << 6, title: 'HypeSquad Bravery', image: 'assets/images/discord-hypesquad-bravery.png', className: 'house-bravery' },
    { flag: 1 << 7, title: 'HypeSquad Brilliance', icon: 'fa-solid fa-sun', className: 'house-brilliance' },
    { flag: 1 << 8, title: 'HypeSquad Balance', icon: 'fa-solid fa-scale-balanced', className: 'house-balance' },
    { flag: 1 << 9, title: 'Early Supporter', icon: 'fa-solid fa-gem', className: 'early-supporter' },
    { flag: 1 << 14, title: 'Bug Hunter Level 2', icon: 'fa-solid fa-bug-slash', className: 'bug-hunter' },
    { flag: 1 << 17, title: 'Early Verified Bot Developer', icon: 'fa-solid fa-code', className: 'verified-developer' },
    { flag: 1 << 18, title: 'Moderator Programs Alumni', icon: 'fa-solid fa-gavel', className: 'moderator' }
];
let currentActivityStart = null;
let activityStateStr = "";
let spotifyStart = null;
let spotifyEnd = null;

const statusColors = {
    online: "#23a559",
    idle: "#f0b232",
    dnd: "#f23f43",
    offline: "#80848e"
};

const DISCORD_PROXY_HOSTS = new Set([
    'cdn.discordapp.com',
    'media.discordapp.net',
    'i.scdn.co'
]);

function proxyDiscordAsset(url) {
    if (!url || typeof url !== 'string') return "";
    try {
        const parsed = new URL(url);
        if (parsed.protocol === 'https:' && DISCORD_PROXY_HOSTS.has(parsed.hostname)) {
            return `/api/discord-asset?url=${encodeURIComponent(parsed.href)}`;
        }
    } catch {
        return "";
    }
    return url;
}

// Poll Lanyard through our Vercel proxy so visitors in regions where Discord is blocked
// still get live presence and avatars without waiting on a blocked WebSocket.
const LANYARD_POLL_MS = 15000;
let lanyardPollTimer = null;
let isFetchingLanyard = false;

async function updateDiscordStatus() {
    if (!DISCORD_ID || isFetchingLanyard) return;
    isFetchingLanyard = true;
    try {
        const res = await fetch(`/api/lanyard?id=${encodeURIComponent(DISCORD_ID)}`);
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && json.data) {
            updateStatus(json.data);
        }
    } catch (error) {
        console.error("Lanyard Proxy Error:", error);
    } finally {
        isFetchingLanyard = false;
    }
}

function startLanyardPolling() {
    if (lanyardPollTimer != null || !DISCORD_ID) return;
    lanyardPollTimer = setInterval(updateDiscordStatus, LANYARD_POLL_MS);
}

function stopLanyardPolling() {
    if (lanyardPollTimer == null) return;
    clearInterval(lanyardPollTimer);
    lanyardPollTimer = null;
}

if (document.visibilityState !== 'hidden') {
    updateDiscordStatus();
    startLanyardPolling();
}
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
        stopLanyardPolling();
    } else {
        updateDiscordStatus();
        startLanyardPolling();
    }
});

function animateChange(element, newValue, type = 'text') {
    if (!element) return;
    if (type === 'image' && element.getAttribute('src') === newValue) return;
    if (type === 'text' && element.textContent === newValue) return;

    element.style.opacity = '0';
    setTimeout(() => {
        if (type === 'image') element.src = newValue;
        else element.textContent = newValue;
        element.style.opacity = '1';
    }, 200);
}

function renderStatusIcon(element, iconClass) {
    if (!element || element.dataset.iconClass === iconClass) return;

    element.style.opacity = '0';
    setTimeout(() => {
        element.replaceChildren();
        if (iconClass) {
            const icon = document.createElement('i');
            icon.className = iconClass;
            icon.setAttribute('aria-hidden', 'true');
            element.appendChild(icon);
        }
        element.dataset.iconClass = iconClass;
        element.style.opacity = '1';
    }, 200);
}

function setImageContent(element, src, className) {
    if (!element) return;
    if (!src) {
        element.replaceChildren();
        return;
    }

    const existing = element.firstElementChild;
    if (existing && existing.tagName === 'IMG' && existing.getAttribute('src') === src && existing.className === className) {
        return;
    }

    element.replaceChildren();
    const image = document.createElement('img');
    image.src = src;
    image.className = className;
    image.alt = '';
    element.appendChild(image);
}

function updateStatus(data) {
    const discordCard = document.getElementById('discord-card');
    const mainAvatar = document.getElementById('discord-avatar');
    const cardAvatar = document.getElementById('discord-card-avatar');
    const cardAvatarWrap = document.getElementById('discord-card-avatar-wrap');
    const cardAvatarDecoration = document.getElementById('discord-card-avatar-decoration');
    const statusDot = document.getElementById('discord-status-dot');
    const usernameEl = document.getElementById('discord-username');
    const badgesEl = document.getElementById('discord-badges');
    const subTextEl = document.getElementById('discord-sub-text');

    if (!data?.discord_user) return;

    const user = data.discord_user;
    const rawAvatarUrl = user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=512` : `https://cdn.discordapp.com/embed/avatars/0.png`;
    const userAvatarUrl = proxyDiscordAsset(rawAvatarUrl);
    const discordStatus = statusColors[data.discord_status] ? data.discord_status : 'offline';
    const statusColor = statusColors[discordStatus];

    if (mainAvatar) {
        if (mainAvatar.getAttribute('src') !== userAvatarUrl) {
            mainAvatar.onload = () => mainAvatar.classList.remove('opacity-0');
            mainAvatar.src = userAvatarUrl;
        }

        const avatarRing = document.getElementById('avatar-ring');
        if (avatarRing) {
            avatarRing.classList.remove('online', 'idle', 'dnd', 'offline');
            avatarRing.classList.add(discordStatus);
        }
    }

    const avatarDecorationAsset = user.avatar_decoration_data?.asset;
    const avatarDecorationUrl = avatarDecorationAsset
        ? proxyDiscordAsset(`https://cdn.discordapp.com/avatar-decoration-presets/${avatarDecorationAsset}.png?size=240&passthrough=true`)
        : "";

    if (usernameEl) usernameEl.textContent = user.global_name || user.username;
    renderDiscordBadges(badgesEl, user.public_flags || 0);

    // Update Discord tag from Lanyard API (primary_guild)
    const tagEl = document.getElementById('discord-tag');
    const tagIconEl = document.getElementById('discord-tag-icon');
    const tagTextEl = document.getElementById('discord-tag-text');
    if (tagEl && user.primary_guild && user.primary_guild.tag) {
        if (tagTextEl) tagTextEl.textContent = user.primary_guild.tag;
        tagEl.style.display = 'inline-flex';

        // Add guild badge icon if available
        if (tagIconEl && user.primary_guild.badge) {
            const badgeUrl = proxyDiscordAsset(`https://cdn.discordapp.com/guild-tag-badges/${user.primary_guild.identity_guild_id}/${user.primary_guild.badge}.png?size=64`);
            setImageContent(tagIconEl, badgeUrl, 'w-3 h-3 rounded-sm object-cover');
            tagIconEl.style.display = 'flex';
        } else if (tagIconEl) {
            tagIconEl.style.display = 'none';
        }
    } else if (tagEl) {
        tagEl.style.display = 'none';
    }

    if (discordCard) discordCard.classList.remove('hidden');

    if (discordTimer) clearInterval(discordTimer);
    discordTimer = null;
    currentActivityStart = null;
    activityStateStr = "";
    spotifyStart = null;
    spotifyEnd = null;
    lastActivityStateStr = "";
    lastSpotifyArtists = "";

    let newStatusPrefix = "";
    let newStatusName = "";
    let newStatusIconClass = "";
    let newLargeImage = "";
    let isSquareImage = false;
    let showDot = true;
    let dotImageUrl = '';
    let dotClass = '';
    let dotBackgroundColor = statusColor;
    let useMobileNotch = false;
    let useMobileIcon = false;

    // Games have priority over Spotify
    const game = data.activities && data.activities.length > 0
        ? data.activities.find(a => a.type === 0)
        : null;
    const hasPresenceActivity = !!game || !!data.listening_to_spotify;
    syncAvatarDecoration(cardAvatarDecoration, hasPresenceActivity ? "" : avatarDecorationUrl);

    if (game) {
        newStatusPrefix = "Playing";
        newStatusName = game.name;
        newStatusIconClass = '';

        let largeIcon = game.assets?.large_image;
        if (largeIcon?.startsWith('mp:')) largeIcon = largeIcon.replace('mp:', 'https://media.discordapp.net/');
        else if (largeIcon) largeIcon = `https://cdn.discordapp.com/app-assets/${game.application_id}/${largeIcon}.png`;
        newLargeImage = largeIcon ? proxyDiscordAsset(largeIcon) : userAvatarUrl;
        isSquareImage = !!largeIcon;

        if (game.assets?.small_image) {
            let smallIcon = game.assets.small_image;
            if (smallIcon.startsWith('mp:')) smallIcon = smallIcon.replace('mp:', 'https://media.discordapp.net/');
            else smallIcon = `https://cdn.discordapp.com/app-assets/${game.application_id}/${smallIcon}.png`;

            showDot = true;
            dotClass = "absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full border-2 border-[#111] bg-[#111] flex items-center justify-center overflow-hidden transition-all duration-300";
            dotImageUrl = proxyDiscordAsset(smallIcon);
            dotBackgroundColor = 'transparent';
        } else {
            showDot = !isSquareImage;
            if (showDot) {
                dotClass = "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-[3px] border-[#111] transition-all duration-300 flex items-center justify-center overflow-hidden";
                dotImageUrl = '';
            }
        }

        activityStateStr = game.details || game.state || "In Game";

        if (game.timestamps && game.timestamps.start) {
            currentActivityStart = game.timestamps.start;
            updateGameString();
            discordTimer = setInterval(updateGameString, 1000);
        }
    }
    else if (data.listening_to_spotify) {
        // Show "Listening" in gray + song name in white + green Spotify icon
        newStatusPrefix = "Listening";
        newStatusName = data.spotify.song;
        newStatusIconClass = 'fa-brands fa-spotify text-green-400 text-[10px] ml-0.5';
        activityStateStr = data.spotify.artist;
        newLargeImage = proxyDiscordAsset(data.spotify.album_art_url);
        isSquareImage = true;
        showDot = false;

        // Setup Spotify time tracking
        if (data.spotify.timestamps) {
            spotifyStart = data.spotify.timestamps.start;
            spotifyEnd = data.spotify.timestamps.end;
            updateSpotifyString();
            discordTimer = setInterval(updateSpotifyString, 1000);
        }
    }
    else {
        newStatusPrefix = discordStatus.charAt(0).toUpperCase() + discordStatus.slice(1);
        newStatusName = "";
        newStatusIconClass = '';
        activityStateStr = "Chilling";
        newLargeImage = userAvatarUrl;
        isSquareImage = false;
        showDot = true;
        dotClass = "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-[3px] border-[#111] transition-all duration-300 flex items-center justify-center overflow-hidden";
        dotImageUrl = '';
    }

    if (showDot && !dotImageUrl && data.active_on_discord_mobile) {
        dotClass = 'absolute -bottom-1 -right-1 w-[18px] h-[18px] transition-all duration-300 flex items-center justify-center overflow-visible';
        dotBackgroundColor = 'transparent';
        useMobileNotch = true;
        useMobileIcon = true;
    }

    // Update status text elements
    const statusPrefixEl = document.getElementById('discord-status-prefix');
    const statusNameEl = document.getElementById('discord-status-name');
    const statusIconEl = document.getElementById('discord-status-icon');

    animateChange(statusPrefixEl, newStatusPrefix, 'text');
    animateChange(statusNameEl, newStatusName, 'text');
    renderStatusIcon(statusIconEl, newStatusIconClass);

    const avatarClass = isSquareImage
        ? "w-10 h-10 object-cover rounded-md transition-all duration-500 ease-in-out"
        : "w-10 h-10 object-cover rounded-full transition-all duration-500 ease-in-out";

    if (cardAvatar.className !== avatarClass) cardAvatar.className = avatarClass;

    if (cardAvatar.getAttribute('src') !== newLargeImage) {
        cardAvatar.style.opacity = '0';
        setTimeout(() => {
            cardAvatar.src = newLargeImage;
            cardAvatar.style.opacity = '1';
        }, 200);
    }

    if (!currentActivityStart && !spotifyStart) animateChange(subTextEl, activityStateStr, 'text');

    if (showDot) {
        statusDot.style.display = 'flex';
        statusDot.className = dotClass;
        statusDot.style.backgroundColor = dotBackgroundColor;
        statusDot.replaceChildren();

        if (dotImageUrl) {
            const iconImage = document.createElement('img');
            iconImage.src = dotImageUrl;
            iconImage.className = 'w-full h-full object-cover';
            iconImage.alt = '';
            statusDot.appendChild(iconImage);
        } else if (useMobileIcon) {
            const mobileIcon = document.createElement('i');
            mobileIcon.className = 'fa-solid fa-mobile-screen-button text-[13px] leading-none';
            mobileIcon.style.color = statusColor;
            mobileIcon.style.filter = `drop-shadow(0 0 4px ${hexToRgbaSafe(statusColor, 0.22)})`;
            mobileIcon.setAttribute('aria-hidden', 'true');
            statusDot.appendChild(mobileIcon);
        }
    } else {
        statusDot.style.display = 'none';
        statusDot.replaceChildren();
    }

    if (cardAvatarWrap) {
        cardAvatarWrap.classList.toggle('mobile-notch', useMobileNotch);
    }
}

let lastActivityStateStr = "";

function updateGameString() {
    const el = document.getElementById('discord-sub-text');
    if (!el || !currentActivityStart) return;

    const diff = Date.now() - currentActivityStart;
    let timeStr = "";

    if (diff > 0) {
        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);
        timeStr = `${hours > 0 ? hours + ':' : ''}${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')} elapsed`;
    }

    const newContent = activityStateStr ? `${activityStateStr} • ${timeStr}` : timeStr;

    // Only animate if activity state changed (not just time)
    if (lastActivityStateStr !== activityStateStr) {
        lastActivityStateStr = activityStateStr;
        el.style.opacity = '0';
        setTimeout(() => {
            el.textContent = newContent;
            el.style.opacity = '1';
        }, 200);
    } else {
        el.textContent = newContent;
    }
}

let lastSpotifyArtists = "";

function updateSpotifyString() {
    const el = document.getElementById('discord-sub-text');
    if (!el || !spotifyStart || !spotifyEnd) return;

    const now = Date.now();
    const elapsed = now - spotifyStart;
    const total = spotifyEnd - spotifyStart;

    // Format time as mm:ss
    const formatTime = (ms) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const elapsedStr = formatTime(elapsed);
    const totalStr = formatTime(total);
    const newContent = activityStateStr ? `${activityStateStr} • ${elapsedStr} / ${totalStr}` : `${elapsedStr} / ${totalStr}`;

    // Only animate if artists changed (not just time)
    if (lastSpotifyArtists !== activityStateStr) {
        lastSpotifyArtists = activityStateStr;
        el.style.opacity = '0';
        setTimeout(() => {
            el.textContent = newContent;
            el.style.opacity = '1';
        }, 200);
    } else {
        // Just time update - no animation
        el.textContent = newContent;
    }
}

// --- CURSOR TRAIL ---
let trailElements = [];
let trailInitialized = false;

function initCursorTrail() {
    const trail = window.CONFIG.cursorTrail;
    if (!trail || !trail.enabled || trailInitialized) return;
    if (isMobileDevice) return; // Disable on mobile
    if (prefersReducedMotion()) return; // Respect user motion preferences

    trailInitialized = true;
    createTrail();
}

function createTrail() {
    const trail = window.CONFIG.cursorTrail;
    const trailColor = trail.color || '#00ff88';
    const trailSize = trail.size || 4;
    const trailLength = trail.length || 10;
    const smoothness = trail.smoothness || 0.15;
    const container = document.body;

    for (let i = 0; i < trailLength; i++) {
        const el = document.createElement('div');
        const size = trailSize * (1 - i / trailLength);
        el.style.cssText = `
            position: fixed;
            width: ${size}px;
            height: ${size}px;
            background: ${trailColor};
            border-radius: 50%;
            pointer-events: none;
            z-index: 99999;
            opacity: ${1 - i / trailLength};
            will-change: transform;
            transform: translate(-50%, -50%);
        `;
        container.appendChild(el);
        trailElements.push({ el, x: 0, y: 0 });
    }

    let mouseX = 0, mouseY = 0;
    const trailPositions = trailElements.map(() => ({ x: 0, y: 0 }));

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function animate() {
        if (!entered || trailElements.length === 0) {
            requestAnimationFrame(animate);
            return;
        }

        // Smooth follow with lerp - first element follows cursor
        trailPositions[0].x += (mouseX - trailPositions[0].x) * smoothness;
        trailPositions[0].y += (mouseY - trailPositions[0].y) * smoothness;

        // Each subsequent element follows the previous one
        for (let i = 1; i < trailLength; i++) {
            const prev = trailPositions[i - 1];
            const curr = trailPositions[i];
            curr.x += (prev.x - curr.x) * smoothness;
            curr.y += (prev.y - curr.y) * smoothness;
        }

        // Update element positions
        trailElements.forEach((item, i) => {
            const pos = trailPositions[i];
            item.el.style.left = pos.x + 'px';
            item.el.style.top = pos.y + 'px';
        });

        requestAnimationFrame(animate);
    }
    animate();
}

// --- CURSOR CLICK EFFECT ---
function initClickEffect() {
    const effect = window.CONFIG.cursorClickEffect;
    if (!effect || !effect.enabled) return;
    if (isMobileDevice) return; // Disable on mobile
    if (prefersReducedMotion()) return; // Respect user motion preferences

    const colors = Array.isArray(effect.colors) && effect.colors.length > 0
        ? effect.colors
        : [effect.color || '#00ff88'];
    const count = effect.count || 8;
    const sizeVariation = effect.sizeVariation !== false;
    const spread = effect.spread !== false;

    document.addEventListener('click', (e) => {
        if (!entered) return; // Only show after "click to enter"

        const x = e.clientX;
        const y = e.clientY;

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');

            // Random color from array
            const color = colors[Math.floor(Math.random() * colors.length)];

            // Random size (4-8px)
            const size = sizeVariation ? 4 + Math.random() * 4 : 6;

            // Angle with optional spread variation
            const baseAngle = (Math.PI * 2 / count) * i;
            const angle = spread ? baseAngle + (Math.random() - 0.5) * 0.5 : baseAngle;

            // Random velocity
            const velocity = 40 + Math.random() * 60;

            particle.style.cssText = `
                position: fixed;
                left: ${x}px;
                top: ${y}px;
                width: ${size}px;
                height: ${size}px;
                background: ${color};
                border-radius: 50%;
                pointer-events: none;
                z-index: 99999;
                transform: translate(-50%, -50%);
                box-shadow: 0 0 ${size}px ${color};
            `;
            document.body.appendChild(particle);

            const destX = x + Math.cos(angle) * velocity;
            const destY = y + Math.sin(angle) * velocity;

            particle.animate([
                { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
                { transform: `translate(${destX - x}px, ${destY - y}px) scale(0) rotate(${Math.random() * 360}deg)`, opacity: 0 }
            ], {
                duration: 500 + Math.random() * 300,
                easing: 'cubic-bezier(0, .9, .57, 1)'
            }).onfinish = () => particle.remove();
        }
    });
}

// --- CURSOR ---
function initCursor() {
    const cursor = CONFIG.cursor;
    const hotspot = CONFIG.cursorHotspot || { x: 0, y: 0 };
    const linkCursor = CONFIG.cursorLink;
    const linkHotspot = CONFIG.cursorLinkHotspot || { x: 0, y: 0 };

    // Main cursor
    if (!cursor || cursor === 'default') {
        document.body.style.cursor = 'default';
    } else if (cursor.includes('<svg')) {
        const encoded = encodeURIComponent(cursor).replace(/'/g, '%27').replace(/"/g, '%22');
        document.body.style.cursor = `url('data:image/svg+xml;utf8,${encoded}') ${hotspot.x} ${hotspot.y}, auto`;
    } else {
        document.body.style.cursor = `url('${cursor}') ${hotspot.x} ${hotspot.y}, auto`;
    }

    // Link cursor
    if (linkCursor && linkCursor !== 'default') {
        const linkStyle = linkCursor.includes('<svg')
            ? `url('data:image/svg+xml;utf8,${encodeURIComponent(linkCursor).replace(/'/g, '%27').replace(/"/g, '%22')}') ${linkHotspot.x} ${linkHotspot.y}, pointer`
            : `url('${linkCursor}') ${linkHotspot.x} ${linkHotspot.y}, pointer`;

        // More general selector including iziToast dynamically created elements
        document.body.querySelectorAll('a, button, [onclick], .cursor-pointer, .iziToast, .iziToast *, [class*="iziToast"]').forEach(el => {
            el.style.cursor = linkStyle;
        });
    }
}

// --- CONFIG INITIALIZATION ---
function initConfig() {
    const config = CONFIG;
    if (!config) return;

    document.title = config.title || "My Bio";
    const nickEl = document.getElementById('main-nickname');
    if (nickEl) nickEl.textContent = config.nickname || "User";

    const bgPoster = document.getElementById('bg-poster');
    const bgVideo = document.getElementById('video-bg');
    const posterSrc = config.background?.poster;
    const videoSrc = config.background?.video;
    const videoWebmSrc = config.background?.video_webm;
    if (bgPoster && posterSrc && bgPoster.getAttribute('src') !== posterSrc) {
        bgPoster.src = posterSrc;
    }
    if (bgVideo) {
        // Keep sources as metadata until the user enters the site. This prevents a
        // background video from competing with the initial page render.
        if (videoWebmSrc) bgVideo.dataset.videoWebmSrc = videoWebmSrc;
        if (videoSrc) bgVideo.dataset.videoMp4Src = videoSrc;
    }

    const socialContainer = document.getElementById('social-links');
    if (socialContainer && config.social_links) {
        // Default neon color if not specified for individual link
        const defaultNeonColor = '#00ff00';
        // Convert hex to rgba for glow
        const hexToRgba = (hex, alpha) => {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        };

        const fragment = document.createDocumentFragment();
        config.social_links.forEach(link => {
            const safeUrl = toSafeExternalUrl(link.url);
            if (!safeUrl) return;

            const a = document.createElement('a');
            a.href = safeUrl;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';

            // Use individual neon color or default
            const neonColor = link.neonColor || defaultNeonColor;
            const neonGlow = hexToRgba(neonColor, 0.6);

            a.className = "social-link group relative w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center";
            a.style.setProperty('--brand-color', neonColor);
            a.style.setProperty('--brand-glow', neonGlow);

            if (link.icon) {
                const i = document.createElement('i');
                i.className = `${link.icon} text-xl transition-all duration-300 opacity-70 group-hover:opacity-100 text-white`;
                a.appendChild(i);
            } else if (link.svg) {
                const wrapper = document.createElement('span');
                wrapper.className = 'transition-all duration-300 opacity-70 group-hover:opacity-100';
                wrapper.innerHTML = link.svg;
                a.appendChild(wrapper);
            }
            fragment.appendChild(a);
        });
        socialContainer.innerHTML = '';
        socialContainer.appendChild(fragment);
    }

    initProjects(config.projects);
}

function syncAvatarDecoration(element, url) {
    if (!element) return;

    if (!url) {
        element.removeAttribute('src');
        element.classList.add('opacity-0');
        return;
    }

    if (element.getAttribute('src') !== url) {
        element.classList.add('opacity-0');
        element.onload = () => element.classList.remove('opacity-0');
        element.src = url;
    } else {
        element.classList.remove('opacity-0');
    }
}

function renderDiscordBadges(element, publicFlags) {
    if (!element) return;

    const badges = discordPublicBadgeMap.filter(badge => (publicFlags & badge.flag) === badge.flag);
    if (!badges.length) {
        element.innerHTML = '';
        element.style.display = 'none';
        return;
    }

    element.innerHTML = badges
        .map(badge => {
            const content = badge.image
                ? `<img src="${badge.image}" alt="" aria-hidden="true">`
                : badge.svg || `<i class="${badge.icon}"></i>`;
            return `<span class="discord-badge ${badge.className}" title="${badge.title}" aria-label="${badge.title}">${content}</span>`;
        })
        .join('');
    element.style.display = 'inline-flex';
}

function hexToRgbaSafe(hex, alpha) {
    if (!hex || typeof hex !== 'string' || !hex.startsWith('#') || hex.length !== 7) {
        return `rgba(255, 255, 255, ${alpha})`;
    }

    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function toSafeExternalUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;

    try {
        const url = new URL(value, window.location.origin);
        return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

function projectIconClassForUrl(url) {
    if (!url) return 'fa-solid fa-arrow-up-right-from-square';
    if (url.includes('t.me/')) return 'fa-brands fa-telegram';
    if (url.includes('github.com/')) return 'fa-brands fa-github';
    return 'fa-solid fa-globe';
}

function sanitizeHexColor(value) {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed) ? trimmed : null;
}

function projectStatusMeta(status, statusColor = null) {
    const customColor = sanitizeHexColor(statusColor);
    const raw = typeof status === 'string' ? status.trim() : '';
    if (!raw) return { color: customColor || '#4ade80', label: 'ACTIVE' };

    const preset = PROJECT_STATUS_PRESETS[raw.toLowerCase()];
    if (preset) {
        return { color: customColor || preset.color, label: preset.label };
    }

    return { color: customColor || '#4ade80', label: raw.toUpperCase() };
}

function createProjectLink(url, label, isSecondary = false) {
    const safeUrl = toSafeExternalUrl(url);
    if (!safeUrl) return null;

    const link = document.createElement('a');
    link.href = safeUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = `catalog-link${isSecondary ? ' secondary' : ''}`;

    const icon = document.createElement('i');
    icon.className = `${projectIconClassForUrl(safeUrl)} text-[9.5px]`;
    icon.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.textContent = label || (isSecondary ? 'More' : 'Open');

    link.append(icon, text);
    return link;
}

function createProjectIcon(project, title, accentBorder) {
    if (project.icon) {
        const projectIcon = document.createElement('img');
        projectIcon.src = project.icon;
        projectIcon.alt = `${title} icon`;
        projectIcon.className = 'catalog-icon';
        return projectIcon;
    }

    const fallbackIcon = document.createElement('div');
    fallbackIcon.className = 'catalog-icon';
    fallbackIcon.style.color = project.accent || '#4ade80';
    fallbackIcon.style.borderColor = accentBorder;
    const icon = document.createElement('i');
    icon.className = `${project.fa_icon || 'fa-solid fa-cube'} text-sm`;
    icon.setAttribute('aria-hidden', 'true');
    fallbackIcon.appendChild(icon);
    return fallbackIcon;
}

function normalizeProjects(projectsConfig) {
    if (!Array.isArray(projectsConfig)) return [];
    return projectsConfig
        .filter(project => project && project.enabled !== false)
        .map((project) => {
            const title = project.title || 'Project';
            const fullDesc = project.description || '';
            const shortDesc = project.short_description || fullDesc;
            const accent = project.accent || '#4ade80';
            const hasMore = Boolean(fullDesc && (shortDesc !== fullDesc || fullDesc.length > 120 || fullDesc.includes('\n')));
            return {
                ...project,
                title,
                fullDesc,
                shortDesc,
                hasMore,
                accent,
                accentBorder: hexToRgbaSafe(accent, 0.38),
                accentGlow: hexToRgbaSafe(accent, 0.08)
            };
        });
}

function toggleCatalogCardExpanded(card, descBox, descEl, labelSpan, project) {
    const key = project.title;
    const nextExpanded = !catalogState.expanded.has(key);
    if (nextExpanded) catalogState.expanded.add(key);
    else catalogState.expanded.delete(key);

    const startHeight = descBox.getBoundingClientRect().height;
    descBox.style.height = `${startHeight}px`;
    descEl.classList.add('swapping');
    card.classList.toggle('expanded', nextExpanded);
    labelSpan.textContent = nextExpanded ? 'less' : 'more';

    setTimeout(() => {
        descEl.classList.toggle('clamped', !nextExpanded);
        descEl.textContent = nextExpanded ? project.fullDesc : project.shortDesc;

        const prevHeight = descBox.style.height;
        descBox.style.height = 'auto';
        const targetHeight = descEl.getBoundingClientRect().height;
        descBox.style.height = prevHeight;
        void descBox.offsetHeight;

        descBox.style.height = `${targetHeight}px`;
        descEl.classList.remove('swapping');

        const onDone = (event) => {
            if (event.propertyName !== 'height') return;
            descBox.style.height = 'auto';
            descBox.removeEventListener('transitionend', onDone);
        };
        descBox.addEventListener('transitionend', onDone);
        setTimeout(() => {
            if (descBox.style.height !== 'auto') descBox.style.height = 'auto';
        }, 420);
    }, 90);
}

function renderProjectsCatalog({ animate = true } = {}) {
    const list = document.getElementById('projects-list');
    const showing = document.getElementById('projects-showing');
    if (!list) return;

    const query = catalogState.query.trim().toLowerCase();
    const filtered = catalogProjects.filter((project) => {
        if (!query) return true;
        return (
            project.title.toLowerCase().includes(query) ||
            project.shortDesc.toLowerCase().includes(query) ||
            project.fullDesc.toLowerCase().includes(query)
        );
    });

    if (showing) {
        showing.textContent = `// showing ${filtered.length} of ${catalogProjects.length}`;
    }

    const stage = document.createElement('div');
    stage.className = `catalog-stage ${catalogState.view === 'grid' ? 'catalog-grid' : 'catalog-list'}`;

    if (!filtered.length) {
        const empty = document.createElement('div');
        empty.className = `catalog-empty${animate ? ' modal-item-in' : ''}`;
        empty.textContent = 'No matching projects found.';
        stage.appendChild(empty);
        list.replaceChildren(stage);
        return;
    }

    filtered.forEach((project, idx) => {
        const st = projectStatusMeta(project.status, project.status_color);
        const delay = `${Math.min(idx, 10) * 32}ms`;

        if (catalogState.view === 'list') {
            const row = document.createElement('div');
            row.className = `catalog-row${animate ? ' modal-item-in' : ''}`;
            row.style.setProperty('--proj-accent', project.accent);
            row.style.setProperty('--proj-accent-border', project.accentBorder);
            row.style.setProperty('--item-delay', delay);

            const icon = createProjectIcon(project, project.title, project.accentBorder);
            const info = document.createElement('div');
            info.className = 'flex-1 min-w-0';

            const top = document.createElement('div');
            top.className = 'flex items-center gap-1.5';
            const dot = document.createElement('span');
            dot.className = 'catalog-status-dot';
            dot.style.backgroundColor = st.color;
            dot.title = st.label;
            const name = document.createElement('span');
            name.className = 'catalog-title text-xs font-bold text-white truncate';
            name.textContent = project.title;
            top.append(dot, name);

            const desc = document.createElement('div');
            desc.className = 'catalog-desc text-[10px] text-neutral-400 truncate mt-0.5';
            desc.textContent = project.shortDesc;
            info.append(top, desc);

            const actions = document.createElement('div');
            actions.className = 'catalog-row-actions flex items-center gap-1 shrink-0';
            const primaryLink = createProjectLink(project.url, project.link_text);
            const secondaryLink = createProjectLink(project.secondary_url, project.secondary_link_text, true);
            if (primaryLink) actions.appendChild(primaryLink);
            if (secondaryLink) actions.appendChild(secondaryLink);

            row.append(icon, info, actions);
            stage.appendChild(row);
            return;
        }

        const isExpanded = catalogState.expanded.has(project.title);
        const card = document.createElement('div');
        card.className = `catalog-card${isExpanded ? ' expanded' : ''}${animate ? ' modal-item-in' : ''}`;
        card.style.setProperty('--proj-accent', project.accent);
        card.style.setProperty('--proj-accent-border', project.accentBorder);
        card.style.setProperty('--proj-accent-glow', project.accentGlow);
        card.style.setProperty('--item-delay', delay);

        const top = document.createElement('div');
        top.className = 'flex items-center gap-2.5';
        const icon = createProjectIcon(project, project.title, project.accentBorder);
        const meta = document.createElement('div');
        meta.className = 'flex-1 min-w-0';

        const nameRow = document.createElement('div');
        nameRow.className = 'flex items-center gap-1.5';
        const dot = document.createElement('span');
        dot.className = 'catalog-status-dot';
        dot.style.backgroundColor = st.color;
        dot.title = st.label;
        const name = document.createElement('h4');
        name.className = 'catalog-title text-xs font-bold text-white truncate';
        name.textContent = project.title;
        nameRow.append(dot, name);

        const sub = document.createElement('div');
        sub.className = 'flex items-center gap-1.5 mt-0.5';
        const statusLabel = document.createElement('span');
        statusLabel.className = 'text-[9px] mono-font uppercase tracking-wider font-bold';
        statusLabel.style.color = st.color;
        statusLabel.textContent = st.label;
        sub.appendChild(statusLabel);

        meta.append(nameRow, sub);
        top.append(icon, meta);

        const descBox = document.createElement('div');
        descBox.className = 'catalog-desc-box';
        const desc = document.createElement('p');
        desc.className = `catalog-desc${isExpanded ? '' : ' clamped'}`;
        desc.textContent = isExpanded ? project.fullDesc : project.shortDesc;
        descBox.appendChild(desc);

        const footer = document.createElement('div');
        footer.className = 'flex items-center flex-wrap gap-1.5 mt-auto pt-0.5';
        const primaryLink = createProjectLink(project.url, project.link_text);
        const secondaryLink = createProjectLink(project.secondary_url, project.secondary_link_text, true);
        if (primaryLink) footer.appendChild(primaryLink);
        if (secondaryLink) footer.appendChild(secondaryLink);

        if (project.hasMore) {
            const more = document.createElement('button');
            more.type = 'button';
            more.className = 'catalog-more-btn';
            const labelSpan = document.createElement('span');
            labelSpan.textContent = isExpanded ? 'less' : 'more';
            const chevron = document.createElement('i');
            chevron.className = 'fa-solid fa-chevron-down catalog-more-chevron';
            chevron.setAttribute('aria-hidden', 'true');
            more.append(labelSpan, chevron);
            more.addEventListener('click', () => {
                toggleCatalogCardExpanded(card, descBox, desc, labelSpan, project);
            });
            footer.appendChild(more);
        }

        card.append(top, descBox, footer);
        stage.appendChild(card);
    });

    list.replaceChildren(stage);
}

function initProjects(projectsConfig) {
    const button = document.getElementById('projects-btn');
    const countEl = document.getElementById('projects-count');
    const list = document.getElementById('projects-list');

    if (!button || !list) return;

    catalogProjects = normalizeProjects(projectsConfig);
    if (!catalogProjects.length) return;

    if (countEl) countEl.textContent = String(catalogProjects.length);
    renderProjectsCatalog({ animate: false });
    button.classList.remove('hidden');
}

function initProjectsPopup() {
    const button = document.getElementById('projects-btn');
    const popup = document.getElementById('projects-popup');
    const content = document.getElementById('projects-content');
    const close = document.getElementById('close-projects-popup');
    const searchInput = document.getElementById('projects-search');
    const viewToggle = document.getElementById('projects-view-toggle');
    const btnGrid = document.getElementById('projects-view-grid');
    const btnList = document.getElementById('projects-view-list');

    if (!button || !popup || !content || !close || button.dataset.bound === 'true') return;

    const openPopup = () => {
        popup.classList.remove('opacity-0', 'pointer-events-none');
        content.classList.remove('scale-95');
        content.classList.add('scale-100');
        content.setAttribute('tabindex', '-1');
        renderProjectsCatalog({ animate: true });
        requestAnimationFrame(() => close.focus());
    };

    const closePopup = () => {
        popup.classList.add('opacity-0', 'pointer-events-none');
        content.classList.add('scale-95');
        content.classList.remove('scale-100');
        button.setAttribute('aria-expanded', 'false');
        button.focus();
    };

    const switchView = (nextView, activeBtn, inactiveBtn) => {
        if (catalogState.view === nextView) return;
        catalogState.view = nextView;
        if (viewToggle) viewToggle.dataset.view = nextView;
        activeBtn.classList.add('active');
        activeBtn.setAttribute('aria-pressed', 'true');
        inactiveBtn.classList.remove('active');
        inactiveBtn.setAttribute('aria-pressed', 'false');
        activeBtn.classList.remove('pop');
        void activeBtn.offsetWidth;
        activeBtn.classList.add('pop');

        if (catalogState.switchTimer) clearTimeout(catalogState.switchTimer);
        const stage = document.querySelector('#projects-list .catalog-stage');
        if (stage) stage.classList.add('exiting');
        catalogState.switchTimer = setTimeout(() => {
            catalogState.switchTimer = null;
            renderProjectsCatalog({ animate: true });
        }, 130);
    };

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            catalogState.query = searchInput.value;
            if (catalogState.switchTimer) {
                clearTimeout(catalogState.switchTimer);
                catalogState.switchTimer = null;
            }
            renderProjectsCatalog({ animate: false });
        });
    }

    if (btnGrid && btnList) {
        btnGrid.addEventListener('click', () => switchView('grid', btnGrid, btnList));
        btnList.addEventListener('click', () => switchView('list', btnList, btnGrid));
    }

    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
        animateClick(button);
        button.setAttribute('aria-expanded', 'true');
        openPopup();
    });
    close.addEventListener('click', closePopup);
    popup.addEventListener('click', (e) => {
        if (e.target === popup) closePopup();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !popup.classList.contains('pointer-events-none')) closePopup();
    });

    button.dataset.bound = 'true';
}

// --- UTILS ---
function initTypewriter() {
    const phrases = CONFIG.typewriter_phrases || ["Into the Void"];
    const typeEl = document.getElementById('typewriter');
    if (!typeEl) return;

    let phraseIndex = 0, charIndex = 0, isDeleting = false, typeSpeed = 100;
    let scrollOffset = 0;
    let pauseCount = 0;
    const PAUSE_DURATION = 5; // Show full text for ~5 cycles (about 400ms)

    // Check if mobile using CSS media query (works in devtools too)
    function isMobileView() {
        return window.matchMedia('(max-width: 640px)').matches;
    }

    // Get max characters for current screen width
    function getMaxChars() {
        if (!isMobileView()) return 100;
        const width = window.innerWidth;
        if (width < 380) return 15;
        if (width < 480) return 18;
        if (width < 640) return 22;
        return 50;
    }

    function type() {
        if (!typeEl) return;
        const currentPhrase = phrases[phraseIndex];
        const maxChars = getMaxChars();
        let displayText;

        // On mobile with long phrases, use scrolling effect
        if (isMobileView() && currentPhrase.length > maxChars) {
            if (!isDeleting) {
                // Type until we reach maxChars
                if (charIndex < maxChars) {
                    charIndex++;
                    displayText = currentPhrase.substring(0, charIndex);
                    typeSpeed = 150;
                } else if (scrollOffset < currentPhrase.length - maxChars) {
                    // Scroll through the text
                    scrollOffset++;
                    displayText = currentPhrase.substring(scrollOffset, scrollOffset + maxChars);
                    typeSpeed = 100;
                } else {
                    // Pause at the end - keep showing the last view
                    pauseCount++;
                    displayText = currentPhrase.substring(scrollOffset, scrollOffset + maxChars);
                    if (pauseCount >= PAUSE_DURATION) {
                        isDeleting = true;
                        pauseCount = 0;
                    }
                    typeSpeed = 100;
                }
            } else {
                // Delete
                if (scrollOffset > 0) {
                    scrollOffset--;
                    displayText = currentPhrase.substring(scrollOffset, scrollOffset + maxChars);
                    typeSpeed = 100;
                } else if (charIndex > 0) {
                    charIndex--;
                    displayText = currentPhrase.substring(0, charIndex);
                    typeSpeed = 50;
                } else {
                    // Move to next phrase
                    isDeleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    scrollOffset = 0;
                    charIndex = 0;
                    pauseCount = 0;
                    typeSpeed = 500;
                }
            }
        } else {
            // Normal typing for desktop or short phrases
            if (isDeleting) {
                charIndex--;
                typeSpeed = 50;

                if (charIndex === 0) {
                    isDeleting = false;
                    phraseIndex = (phraseIndex + 1) % phrases.length;
                    typeSpeed = 500;
                }
            } else {
                charIndex++;
                typeSpeed = isMobileView() ? 100 : 150;
            }

            displayText = currentPhrase.substring(0, charIndex);

            if (!isDeleting && charIndex >= currentPhrase.length) {
                isDeleting = true;
                typeSpeed = 2000;
            }
        }

        typeEl.textContent = displayText;
        setTimeout(type, typeSpeed);
    }

    type();
}

function setGreeting() {
    const h = new Date().getHours();
    const el = document.getElementById('time-greeting');
    if (el) {
        if (h < 6) el.textContent = "System Alert: Humans detected in sleeping state. 😴";
        else if (h < 12) el.textContent = "Initializing morning protocols... 🌅";
        else if (h < 18) el.textContent = "System operating in daylight mode. ☀️";
        else el.textContent = "Switching to night vision mode. 🌙";
    }
}

function initTooltips() {
    const cursorTooltip = document.getElementById('link-cursor-tooltip');
    const tooltipText = document.getElementById('tooltip-text');
    if (!cursorTooltip) return;
    document.addEventListener('mousemove', (e) => {
        cursorTooltip.style.left = `${Math.min(e.clientX + 15, window.innerWidth - 150)}px`;
        cursorTooltip.style.top = `${Math.min(e.clientY + 15, window.innerHeight - 40)}px`;
    });
    document.querySelectorAll('a').forEach(link => {
        link.addEventListener('mouseenter', () => {
            if (!window.matchMedia('(hover: hover)').matches) return;
            let url = link.href;
            try {
                if (url.includes(window.location.hostname)) tooltipText.textContent = "SYSTEM ACTION";
                else {
                    let displayUrl = new URL(url).hostname + new URL(url).pathname;
                    displayUrl = displayUrl.replace('www.', '');
                    if (displayUrl.length > 25) displayUrl = displayUrl.substring(0, 25) + '...';
                    tooltipText.textContent = ">> " + displayUrl;
                }
            } catch (_error) { tooltipText.textContent = "LINK"; }
            cursorTooltip.style.opacity = '1';
        });
        link.addEventListener('mouseleave', () => { cursorTooltip.style.opacity = '0'; });
    });
}

// Context menu, toast, and copy helpers live in system.js (shared with 404.html).
const showToast = (window.MyBioSystem && window.MyBioSystem.showToast) || function () { };
const copyToClipboard = (window.MyBioSystem && window.MyBioSystem.copyToClipboard) || (() => Promise.resolve(false));

function initSourceCodeLink() {
    const link = document.getElementById('source-code-link');
    const sourceCodeUrl = CONFIG.context_menu?.source_code_url;
    if (link && sourceCodeUrl) link.href = sourceCodeUrl;
}

// Click animation
function animateClick(el) {
    if (!el) return;
    el.classList.remove('click-press');
    void el.offsetWidth;
    el.classList.add('click-press');
    setTimeout(() => {
        el.classList.remove('click-press');
    }, 160);
}

function initDiscordCard() {
    const card = document.getElementById('discord-card');
    if (card) card.addEventListener('click', copyDiscordNick);
}

function initMusicCopyButton() {
    const button = document.getElementById('copy-lastfm');
    if (button) button.addEventListener('click', copyTrack);
}

function showCopyResult({ icon, title, message, progressBarColor, timeout = 2000 }, copied) {
    showToast(copied
        ? { theme: 'dark', icon, title, message, position: 'topCenter', progressBarColor, timeout }
        : { theme: 'dark', icon: 'fa-solid fa-triangle-exclamation', title, message: 'Copy is unavailable', position: 'topCenter', progressBarColor: '#f0b232', timeout });
}

function copyDiscordNick() {
    const el = document.getElementById('discord-card');
    if (el) {
        el.style.transform = 'scale(0.95)';
        setTimeout(() => el.style.transform = 'scale(1)', 100);
    }

    const copyId = CONFIG.discord?.copy_id || 'User';
    copyToClipboard(copyId).then((copied) => {
        showCopyResult({ icon: 'fa-brands fa-discord', title: 'Discord', message: 'ID is copied', progressBarColor: '#5865F2' }, copied);
    });
}

function copyTrack() {
    if (!hasCurrentTrack) return;
    const song = document.getElementById('fm-song-title').textContent;
    const artist = document.getElementById('fm-artist').textContent;
    if (!song || !artist) return;
    copyToClipboard(`${song} - ${artist}`).then((copied) => {
        showCopyResult({ icon: 'fa-solid fa-music', title: 'ListenBrainz', message: 'Track name copied', progressBarColor: '#eb743b' }, copied);
    });
}

function flashSpecCardCopied(card) {
    if (!card) return;
    const badge = card.querySelector('.spec-copy-badge');
    card.classList.add('copied');
    if (badge) {
        const check = document.createElement('i');
        check.className = 'fa-solid fa-check';
        check.setAttribute('aria-hidden', 'true');
        const label = document.createElement('span');
        label.textContent = 'OK';
        badge.replaceChildren(check, label);
    }
    const prev = specCopyTimers.get(card);
    if (prev) clearTimeout(prev);
    const next = setTimeout(() => {
        card.classList.remove('copied');
        if (badge) {
            const copyIcon = document.createElement('i');
            copyIcon.className = 'fa-regular fa-copy';
            copyIcon.setAttribute('aria-hidden', 'true');
            badge.replaceChildren(copyIcon);
        }
        specCopyTimers.delete(card);
    }, 1400);
    specCopyTimers.set(card, next);
}

function copySpec(type, cardEl = null) {
    let value = '';
    let icon = 'fa-solid fa-microchip';

    switch (type) {
        case 'cpu':
            value = document.getElementById('mobile-spec-cpu').textContent;
            icon = 'fa-solid fa-microchip';
            break;
        case 'gpu':
            value = document.getElementById('mobile-spec-gpu').textContent;
            icon = 'fa-solid fa-display';
            break;
        case 'ram':
            value = document.getElementById('mobile-spec-ram').textContent;
            icon = 'fa-solid fa-memory';
            break;
        case 'storage':
            value = document.getElementById('mobile-spec-storage').textContent;
            icon = 'fa-solid fa-hard-drive';
            break;
        case 'platform':
            value = CONFIG.system_specs?.platform || 'WINDOWS';
            icon = 'fa-brands fa-windows';
            break;
    }
    if (value && value !== '...') {
        copyToClipboard(value).then((copied) => {
            if (copied) flashSpecCardCopied(cardEl);
            showCopyResult({ icon, title: type.toUpperCase(), message: `${value} copied`, progressBarColor: '#22c55e' }, copied);
        });
    }
}

function copyAllSpecs(buttonEl = null) {
    const specs = CONFIG.system_specs;
    if (!specs) return;

    const allText = `CPU: ${specs.cpu}
GPU: ${specs.gpu}
RAM: ${specs.ram}
SSD: ${specs.storage}
PLATFORM: ${specs.platform || 'WINDOWS'}`;

    copyToClipboard(allText).then((copied) => {
        if (copied && buttonEl) {
            buttonEl.classList.add('copied');
            const check = document.createElement('i');
            check.className = 'fa-solid fa-check';
            check.setAttribute('aria-hidden', 'true');
            const text = document.createElement('span');
            text.textContent = 'Copied all specs';
            buttonEl.replaceChildren(check, text);

            const prev = specCopyTimers.get(buttonEl);
            if (prev) clearTimeout(prev);
            const next = setTimeout(() => {
                buttonEl.classList.remove('copied');
                const copyIcon = document.createElement('i');
                copyIcon.className = 'fa-regular fa-copy';
                copyIcon.setAttribute('aria-hidden', 'true');
                const label = document.createElement('span');
                label.textContent = 'Copy all specs';
                buttonEl.replaceChildren(copyIcon, label);
                specCopyTimers.delete(buttonEl);
            }, 1600);
            specCopyTimers.set(buttonEl, next);
        }
        showCopyResult({
            icon: 'fa-solid fa-copy',
            title: 'SPECS',
            message: 'All specs copied',
            progressBarColor: '#22c55e',
            timeout: 2500
        }, copied);
    });
}

// Reboot screen actions are bound by the shared system module.

// Cinematic mode: original was Insert-only; many laptops/Macs lack that key, so accept H too.
// Skip when the user is typing into a form field.
document.addEventListener('keydown', (e) => {
    const isCinematicKey = e.code === 'Insert' || (e.code === 'KeyH' && !e.ctrlKey && !e.metaKey && !e.altKey);
    if (!isCinematicKey) return;
    if (e.target && e.target.closest && e.target.closest('input, textarea, [contenteditable="true"]')) return;

    mainContainer.classList.toggle('ui-hidden');
    if (videoBg) {
        const vignette = document.getElementById('vignette');
        if (mainContainer.classList.contains('ui-hidden')) {
            videoBg.classList.add('video-clean');
            if (vignette) vignette.style.opacity = '0';
        } else {
            videoBg.classList.remove('video-clean');
            if (vignette) vignette.style.opacity = '1';
        }
    }
});

function initBackgroundVideo() {
    if (!videoBg || videoBg.dataset.loaded === 'true') return;
    if (prefersReducedMotion() || navigator.connection?.saveData) return;

    const webmSourceUrl = CONFIG.background?.video_webm || videoBg.dataset.videoWebmSrc;
    const mp4SourceUrl = CONFIG.background?.video || videoBg.dataset.videoMp4Src;
    if (!webmSourceUrl && !mp4SourceUrl) return;

    if (webmSourceUrl) {
        const webmSource = document.createElement('source');
        webmSource.src = webmSourceUrl;
        webmSource.type = 'video/webm';
        videoBg.appendChild(webmSource);
    }
    if (mp4SourceUrl) {
        const mp4Source = document.createElement('source');
        mp4Source.src = mp4SourceUrl;
        mp4Source.type = 'video/mp4';
        videoBg.appendChild(mp4Source);
    }
    videoBg.dataset.loaded = 'true';
    videoBg.load();

    const playPromise = videoBg.play();
    if (playPromise) playPromise.catch(() => { });
}

// --- SMOOTH VIDEO LOAD ---
const videoElement = document.getElementById('video-bg');

function onVideoReady() {
    videoElement.classList.add('video-ready');
}

if (videoElement.readyState >= 3) onVideoReady();
else {
    videoElement.addEventListener('canplaythrough', onVideoReady, { once: true });
    videoElement.addEventListener('loadeddata', onVideoReady, { once: true });
}
