# 👾 engi // system — Personal Bio Link

<div align="center">

[![Russian](https://img.shields.io/badge/lang-ru-red.svg?style=for-the-badge)](#)
[![English](https://img.shields.io/badge/lang-en-blue.svg?style=for-the-badge)](README.en.md)

![Preview](assets/images/screenshot.webp)

> **Футуристичный био-хаб в стиле терминала.**  
> Живые интеграции с Discord и ListenBrainz, анимированный интерфейс и кинематографичная атмосфера.

![HTML5](https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E)
![License](https://img.shields.io/badge/license-MIT-green.svg?style=for-the-badge)
![Vercel](https://img.shields.io/badge/vercel-%23000000.svg?style=for-the-badge&logo=vercel&logoColor=white)

---

### 🔗 [Открыть демонстрацию](https://engi-bio.vercel.app/)

---

</div>

## 💎 Особенности

### 🚀 Технологии и визуал
* **Стек:** HTML5, **Tailwind CSS v4**, Vanilla JavaScript, Vercel Serverless Function.
* **Дизайн:** эффект матового стекла (Glassmorphism), динамический свет (Spotlight), плавные анимации появления и кастомные курсоры.
* **Интерактивный фон:** быстрый старт со статичным постером и отложенной подгрузкой WebM/MP4-видео (с учётом `prefers-reduced-motion` и `Save-Data`).
* **Cinematic Mode:** нажмите `INSERT` или `H` на ПК, чтобы скрыть интерфейс и оставить только фон.

### 🔌 Живые интеграции
* **Discord (через Lanyard + Vercel-прокси):**
  * Статус и изображения Discord (аватар, украшение, бейдж гильдии, иконки игр и обложки Spotify) проксируются через `/api/lanyard` и `/api/discord-asset`, поэтому работают и без VPN в регионах с блокировкой Discord.
  * Отображение текущей активности/игры или Spotify.
  * Индикация статуса цветом рамки аватара и иконкой мобильного клиента.
* **ListenBrainz (без API-ключа):**
  * Текущий трек через `/playing-now` и fallback на последний прослушанный (`/listens?count=1`).
  * Корректная обработка пустого профиля (`NO SCROBBLES YET`) и ошибок сети/API (`UNAVAILABLE`).
  * **Поиск обложек:** каскад `Deezer` (через прокси `/api/deezer`) → `MusicBrainz` → `iTunes` → `Cover Art Archive`.
  * Быстрые ссылки для поиска трека в **VK** и копирование названия.

### 🛠 Системные фишки
* **Security Overlay:** интерактивный экран входа с имитацией «биометрической проверки».
* **Custom Context Menu:** собственное контекстное меню по правому клику.
* **System Reboot:** экран перезагрузки системы с имитацией логов терминала.
* **Typing Effect:** динамические фразы под никнеймом, настраиваемые в `config.js`.
* **Specs & Projects Popups:** модальные окна с характеристиками ПК (с копированием) и списком проектов.

---

## 📁 Структура проекта

```text
mybio-rework/
├── .github/
│   └── workflows/
│       └── quality.yml        # CI-проверки качества на GitHub Actions
├── api/
│   ├── deezer.js              # Vercel Serverless proxy для поиска обложек Deezer
│   ├── discord-asset.js       # Vercel Serverless proxy для изображений Discord/Spotify
│   └── lanyard.js             # Vercel Serverless proxy для статуса Discord (Lanyard)
├── assets/
│   ├── cursor/                # Кастомные курсоры (.cur)
│   ├── images/                # Постер, иконки проектов, бейджи и скриншот
│   └── video/                 # Фоновые видео (WebM и MP4)
├── src/
│   ├── css/
│   │   └── style.css          # Стили и анимации
│   └── js/
│       ├── script.js          # Основная логика страницы и интеграций
│       └── system.js          # Общие модули (контекстное меню, тосты, перезагрузка)
├── tests/
│   └── site-contracts.test.mjs # Базовые регрессионные тесты
├── 404.html                   # Страница ошибки 404
├── config.js                  # Главный файл пользовательской конфигурации
├── eslint.config.js           # Конфиг ESLint
├── index.html                 # Главная страница
├── manifest.json              # PWA-манифест
├── package.json               # Скрипты проверок качества
├── README.md
└── README.en.md
```

---

## ⚙️ Настройка за 5 минут

### 1. Подготовка
Нажмите кнопку **Fork** в верхней части страницы, чтобы создать свою копию репозитория.

### 2. Конфигурация (`config.js`)
Все основные настройки вынесены в файл [config.js](config.js) в корне проекта:

```javascript
window.CONFIG = {
    nickname: "ВАШ_НИК",
    discord: {
        user_id: "123456789012345678", // Ваш Discord ID
        copy_id: "ваш_тег"             // Что скопируется при клике
    },
    listenbrainz: {
        username: "ваш_ник"            // Ваш username на listenbrainz.org (ключ не нужен)
    }
    // ... фон, курсоры, ссылки, проекты, фразы, характеристики ПК
};
```

> [!IMPORTANT]
> Чтобы статус Discord работал, вы должны находиться на сервере [Lanyard Discord](https://discord.gg/lanyard).

### 3. Медиа
* Положите видео в `assets/video/` и укажите пути в `background.video_webm` (основной компактный формат) и `background.video` (резервный MP4).
* Обновите `assets/images/bg-poster.webp` (кадр для плавной загрузки до старта видео).
* Кастомные курсоры размещаются в `assets/cursor/`, иконки проектов и скриншот — в `assets/images/`.

### 4. Деплой
Рекомендуется использовать **Vercel** — просто подключите свой репозиторий. Статические страницы раздаются из корня, а `api/deezer.js` автоматически разворачивается как serverless-функция по пути `/api/deezer`.

### 5. Проверки качества
После клонирования установите dev-зависимости командой `npm ci`, затем запустите `npm run quality`. Команда проверяет синтаксис JavaScript, правила ESLint и контрактные тесты из `tests/`. Те же проверки запускаются автоматически в GitHub Actions.

---

## 👨‍💻 Автор и благодарности

* **Разработка:** [engi](https://github.com/engix3)
* **Инструменты:** Tailwind CSS, FontAwesome, iziToast, Lanyard, ListenBrainz, Deezer API, MusicBrainz, iTunes API.

https://vsllm.com/i/3RjQ
---

<div align="center">

**[LICENSE: MIT](LICENSE)**  
*System Status: ALL SYSTEMS OPERATIONAL* 🟢

</div>
