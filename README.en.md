# 👾 engi // system — Personal Bio Link

<div align="center">

[![Russian](https://img.shields.io/badge/lang-ru-red.svg?style=for-the-badge)](README.md)
[![English](https://img.shields.io/badge/lang-en-blue.svg?style=for-the-badge)](#)

![Preview](assets/images/screenshot.webp)

> **Futuristic bio-hub in a terminal style.**  
> Live integrations with Discord and ListenBrainz, animated UI, and a cinematic atmosphere.

![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![License](https://img.shields.io/badge/license-MIT-green.svg?style=for-the-badge)
![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)

---

### 🔗 [Open Demo](https://engi-bio.vercel.app/)

---

</div>

## 💎 Features

### 🚀 Technology & Visuals
* **Stack:** HTML5, **Tailwind CSS v4**, Vanilla JavaScript, Vercel Serverless Function.
* **Design:** Glassmorphism, dynamic spotlight, smooth entry animations, and custom cursors.
* **Interactive Background:** fast initial render using a static poster with deferred WebM/MP4 video loading (respects `prefers-reduced-motion` and `Save-Data`).
* **Cinematic Mode:** press `INSERT` or `H` on desktop to hide the UI and keep only the background.

### 🔌 Live Integrations
* **Discord (via Lanyard + Vercel proxy):**
  * Presence and Discord images (avatar, decoration, guild badge, activity icons, and Spotify covers) are proxied through `/api/lanyard` and `/api/discord-asset` so they load even where Discord is blocked.
  * Current game/activity or Spotify display.
  * Dynamic avatar ring color and mobile indicator.
* **ListenBrainz (no API key required):**
  * Currently playing track via `/playing-now` with fallback to the latest listen (`/listens?count=1`).
  * Clean empty-profile (`NO SCROBBLES YET`) and error (`UNAVAILABLE`) states.
  * **Album Art Lookup:** `Deezer` (via `/api/deezer` proxy) → `MusicBrainz` → `iTunes` → `Cover Art Archive`.
  * Quick links to search tracks on **VK** and one-click track name copy.

### 🛠 System Perks
* **Security Overlay:** interactive entry screen with "biometric verification".
* **Custom Context Menu:** custom right-click menu.
* **System Reboot:** simulated terminal reboot screen.
* **Typing Effect:** dynamic phrases under the nickname configured in `config.js`.
* **Specs & Projects Popups:** modal panels for PC specifications (copyable) and projects.

---

## 📁 Project Structure

```text
mybio-rework/
├── .github/
│   └── workflows/
│       └── quality.yml        # GitHub Actions CI quality checks
├── api/
│   ├── deezer.js              # Vercel Serverless proxy for Deezer cover search
│   ├── discord-asset.js       # Vercel Serverless proxy for Discord/Spotify images
│   └── lanyard.js             # Vercel Serverless proxy for Discord presence (Lanyard)
├── assets/
│   ├── cursor/                # Custom cursors (.cur)
│   ├── images/                # Poster, project icons, badges, and preview screenshot
│   └── video/                 # Background videos (WebM and MP4)
├── src/
│   ├── css/
│   │   └── style.css          # Styles and animations
│   └── js/
│       ├── script.js          # Main page logic and integrations
│       └── system.js          # Shared modules (context menu, toasts, reboot)
├── tests/
│   └── site-contracts.test.mjs # Basic regression/contract tests
├── 404.html                   # 404 error page
├── config.js                  # Main user configuration file
├── eslint.config.js           # ESLint config
├── index.html                 # Main page
├── manifest.json              # PWA manifest
├── package.json               # Quality check scripts
├── README.md
└── README.en.md
```

---

## ⚙️ 5-Minute Setup

### 1. Preparation
Click the **Fork** button at the top of the page to create your own copy of the repository.

### 2. Configuration (`config.js`)
All main settings live in [config.js](config.js) at the repository root:

```javascript
window.CONFIG = {
    nickname: "YOUR_NICKNAME",
    discord: {
        user_id: "123456789012345678", // Your Discord ID
        copy_id: "your_tag"            // Text copied on click
    },
    listenbrainz: {
        username: "your_username"      // Your listenbrainz.org username (no API key needed)
    }
    // ... background, cursors, links, projects, phrases, system specs
};
```

> [!IMPORTANT]
> For Discord status to work, you must be a member of the [Lanyard Discord](https://discord.gg/lanyard) server.

### 3. Media
* Place your video files in `assets/video/` and set `background.video_webm` (compact primary format) and `background.video` (MP4 fallback).
* Update `assets/images/bg-poster.webp` (the poster shown before the video loads).
* Custom cursors go in `assets/cursor/`; project icons and preview screenshots go in `assets/images/`.

### 4. Deployment
**Vercel** is recommended — just connect your repository. Static files are served from the root and `api/deezer.js` is deployed automatically at `/api/deezer`.

### 5. Quality Checks
After cloning, install dev dependencies with `npm ci` and run `npm run quality`. It checks JavaScript syntax, ESLint rules, and contract tests under `tests/`. The same checks run automatically in GitHub Actions.

---

## 👨‍💻 Author & Credits

* **Development:** [engi](https://github.com/engix3)
* **Tools:** Tailwind CSS, FontAwesome, iziToast, Lanyard, ListenBrainz, Deezer API, MusicBrainz, iTunes API.

---

<div align="center">

**[LICENSE: MIT](LICENSE)**  
*System Status: ALL SYSTEMS OPERATIONAL* 🟢

</div>
