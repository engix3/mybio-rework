window.CONFIG = {
    // Cursor: 'default' or path to .cur/.png file
    // Put cursor files in assets/cursor/
    cursor: 'assets/cursor/cursor.cur',      // main cursor
    cursorHotspot: { x: 7, y: 4 },    // hotspot offset for main cursor
    cursorLink: 'assets/cursor/link.cur',    // cursor for links
    cursorLinkHotspot: { x: 7, y: 4 }, // hotspot offset for link cursor

    // Cursor trail (follows cursor)
    cursorTrail: {
        enabled: true,
        color: '#00ff00',
        size: 5,
        length: 20,
        smoothness: 0.25
    },

    // Click effect (sparkles on click)
    cursorClickEffect: {
        enabled: true,
        color: '#00ff00',
        count: 6,
        sizeVariation: true,
        spread: true
    },

    // Page title shown in browser tab
    title: "engi // system",

    // Nickname shown on the main card
    nickname: "engi",

    // Phrases for the typewriter effect
    typewriter_phrases: [
        "still searching empty logs for you",
        "heart tuned to your name",
        "counting seconds without you",
        "appending you to every night",
        "background process forever yours"
    ],

    // Background settings
    background: {
        poster: "assets/images/bg-poster.webp",
        // Modern browsers receive this compact format first; MP4 is retained as a fallback.
        video_webm: "assets/video/hatsune-miku-nostalgic-night-moewalls-com-1080p.webm",
        video: "assets/video/hatsune-miku-nostalgic-night-moewalls-com.mp4"
    },

    // Social Links
    social_links: [
        {
            name: "Discord",
            url: "https://discord.com/users/1257675618175422576",
            icon: "fa-brands fa-discord",
            neonColor: "#5865F2"
        },
        {
            name: "GitHub",
            url: "https://github.com/engix3",
            icon: "fa-brands fa-github",
            neonColor: "#ffffff"
        },
        {
            name: "Telegram",
            url: "https://t.me/Engih1",
            icon: "fa-brands fa-telegram",
            neonColor: "#26A5E4"
        },
        {
            name: "VK",
            url: "https://vk.com/engiyt",
            icon: "fa-brands fa-vk",
            neonColor: "#0077FF"
        },
        {
            name: "TikTok",
            url: "https://www.tiktok.com/@engi_tt",
            icon: "fa-brands fa-tiktok",
            neonColor: "#ff0050"
        },
        {
            name: "YouTube",
            url: "https://www.youtube.com/@engiX3",
            icon: "fa-brands fa-youtube",
            neonColor: "#FF0000"
        },
        {
            name: "Steam",
            url: "https://steamcommunity.com/id/engioff/",
            icon: "fa-brands fa-steam",
            neonColor: "#00adee"
        },
        {
            name: "Roblox",
            url: "https://www.roblox.com/users/540243341/profile",
            neonColor: "#ffffffff",
            svg: '<svg class="w-5 h-5 fill-current text-white group-hover:scale-110 transition-transform duration-300" role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M18.926 23.998 0 18.892 5.075.002 24 5.108ZM15.348 10.09l-5.282-1.453-1.414 5.273 5.282 1.453z"/></svg>'
        },
        {
            name: "rscripts",
            url: "https://rscripts.net/@engi",
            neonColor: "#8974ffff",
            svg: '<svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-white transition-colors duration-300" viewBox="0 0 820 820" fill="none"><path fill="currentColor" d="M550 125.1c-27.5 15.6-54.5 30.6-68.5 38.1-6.6 3.5-21.7 11.8-33.5 18.5-11.8 6.6-28 15.5-36 19.8-8 4.3-17.9 9.9-22 12.5-9.3 5.8-78.4 44.2-90 50-8 4-18.3 9.8-53 29.5-8 4.6-17.9 10.1-22 12.3l-7.5 3.9.1 8.9c0 4.9.3 48.6.6 97.1.4 48.5.9 88.6 1.2 89.1.8 1.3 29.8 17.5 57.4 32l10.2 5.3.1-46.3c.1-25.5.5-68.6.8-95.8l.6-49.4 11.1-6.1c6.1-3.4 12.4-7.1 14-8.2 1.6-1.1 7-4.2 11.9-6.8 5-2.7 13.1-7.2 18-10.1 10.1-5.9 60.8-34.8 73-41.6 4.4-2.5 23-13.1 41.4-23.6 18.3-10.5 34.6-19.4 36.3-19.7 5.9-1.3 5.8-2.4 5.8 44.5v42.8l-4.2 3.7c-5.1 4.3-24.4 16.5-41.3 26-6.6 3.7-27.7 16-46.9 27.4l-34.8 20.6.7 31.5c1.1 52.9 1.3 57.3 2.7 58.6 1.4 1.2 33.3 19.6 54.5 31.5 6.8 3.7 13.5 7.6 15 8.7 1.6 1 8 4.7 14.3 8.1 12.7 7 35.7 21.9 38 24.6 1.3 1.5 1.6 10 2 52.9l.5 51.1 28.5 16.3c41.1 23.6 47.1 26.7 48.1 25.1.4-.8.8-43.1.7-94.2 0-90.9-.1-92.8-2-95.2-1.1-1.4-4.1-3.7-6.8-5-5.6-2.9-73.9-42.8-93.7-54.8-7.6-4.6-18.2-11-23.5-14.1-5.4-3.1-9.8-6.3-9.8-7.1 0-.7 2.6-2.9 5.8-4.8 9.4-5.6 34-19.1 47.3-26 6.8-3.5 21.2-11.1 31.9-16.9 10.7-5.8 24.8-13.2 31.3-16.4l11.7-5.9V240.8c0-69.8-.1-126.8-.2-126.8-.2 0-9.1 5-19.8 11.1z" /></svg>'
        }
    ],

    // Projects catalog
    // Доступные пресеты status:
    //   "active"      -> ACTIVE (зелёный)
    //   "beta"        -> BETA (жёлтый)
    //   "wip"         -> WIP (голубой)
    //   "soon"        -> SOON (фиолетовый)
    //   "paused"      -> PAUSED (оранжевый)
    //   "maintenance" -> MAINTENANCE (янтарный)
    //   "broken" / "down" / "offline" -> OFFLINE (красный)
    //   "private"     -> PRIVATE (серый)
    //   "archived"    -> ARCHIVE (тёмно-серый)
    // Можно указать любой свой текст в status (выведется ВЕРХНИМ РЕГИСТРОМ),
    // а цвет задать через необязательное поле status_color: "#hex".
    projects: [
        {
            enabled: true,
            status: "active",
            title: "engilink",
            description: "Быстрый, стабильный VPN на своих серверах",
            icon: "assets/images/engilink-logo.png",
            link_text: "Сайт",
            url: "https://engilink.ru",
            secondary_link_text: "Telegram-бот",
            secondary_url: "https://t.me/engivpn_bot",
            accent: "#A9C2FF"
        },
        {
            enabled: true,
            status: "paused",
            title: "ReWave",
            description: "Мощный исполнитель скриптов для Roblox, созданный для того, чтобы вы могли максимально эффективно использовать скрипты.",
            icon: "assets/images/rewave-logo.png",
            link_text: "Сайт",
            url: "https://re-wave.vercel.app",
            accent: "#0285C8"
        },
        {
            enabled: true,
            status: "beta",
            title: "Vibes",
            short_description: "Мод Vibes (RU, ванила, поддержка ВК): питч-шифтер, скорость и реверберация.",
            description: "Модифицированная версия расширения Vibes (русский язык, ваниловый режим, поддержка ВК).\nОписание: Питч-шифтер, регулятор скорости и реверберация для любого видео или аудио. Включает в себя эффекты slowed+reverb, пресеты в стиле nightcore и бодрящего краба!",
            icon: "assets/images/modded-vibes-logo.png",
            link_text: "GitHub",
            url: "https://github.com/engix3/vibes-modded/releases",
            accent: "#D97706"
        },
		{
            enabled: true,
            status: "private",
            title: "engimc launcher",
            description: "Минималистичный портативный-лаунчер Minecraft для игры с друзьями",
            icon: "assets/images/engimc-launcher-logo.png",
            link_text: "GitHub",
            url: "https://github.com/engix3/engimc-assets/releases",
            accent: "#7747DB"
        }
		
    ],

    // Integrations
    discord: {
        user_id: "1257675618175422576",
        copy_id: "engi4"
    },
    listenbrainz: {
        username: "engitt"
    },

    // Context Menu
    context_menu: {
        source_code_url: "https://github.com/engix3/mybio-rework"
    },

    // System Specifications
    system_specs: {
        cpu: "Ryzen 7 7745HX",
        gpu: "RTX 4050 Laptop",
        ram: "16GB DDR5 4800MHz",
        storage: "512GB NVMe",
        platform: "Windows 11 Pro"
    }
};
