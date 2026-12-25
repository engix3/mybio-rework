import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readProjectFile = (filePath) => readFile(new URL(`../${filePath}`, import.meta.url), 'utf8');

test('HTML pages do not use inline event handlers', async () => {
    const pages = await Promise.all([
        readProjectFile('index.html'),
        readProjectFile('404.html')
    ]);

    for (const page of pages) {
        assert.doesNotMatch(page, /\son[a-z]+\s*=/i);
    }
});

test('Discord activity text is not rendered through innerHTML', async () => {
    const script = await readProjectFile('src/js/script.js');

    assert.match(script, /el\.textContent = newContent/g);
    assert.doesNotMatch(script, /el\.innerHTML = newContent/);
    assert.match(script, /statusDot\.replaceChildren\(\)/);
});

test('background video is deferred and has a compact WebM source', async () => {
    const [html, config, script] = await Promise.all([
        readProjectFile('index.html'),
        readProjectFile('config.js'),
        readProjectFile('src/js/script.js')
    ]);

    assert.match(html, /preload="none"/);
    assert.match(html, /data-video-webm-src=/);
    assert.match(config, /video_webm:/);
    assert.match(script, /navigator\.connection\?\.saveData/);
    assert.match(script, /prefersReducedMotion\(\)/);
});

test('local asset and script paths point to existing files', async () => {
    const { access } = await import('node:fs/promises');
    const paths = [
        'api/deezer.js',
        'api/lanyard.js',
        'api/discord-asset.js',
        'src/css/style.css',
        'src/js/script.js',
        'src/js/system.js',
        'assets/cursor/cursor.cur',
        'assets/cursor/link.cur',
        'assets/images/bg-poster.webp',
        'assets/images/discord-hypesquad-bravery.png',
        'assets/images/engilink-logo.png',
        'assets/images/engimc-launcher-logo.png',
        'assets/images/modded-vibes-logo.png',
        'assets/images/rewave-logo.png',
        'assets/images/screenshot.webp',
        'assets/video/hatsune-miku-nostalgic-night-moewalls-com-1080p.webm',
        'assets/video/hatsune-miku-nostalgic-night-moewalls-com.mp4'
    ];

    for (const filePath of paths) {
        await access(new URL(`../${filePath}`, import.meta.url));
    }
});

test('Discord presence and media go through hardened Vercel proxies', async () => {
    const [script, lanyardProxy, assetProxy] = await Promise.all([
        readProjectFile('src/js/script.js'),
        readProjectFile('api/lanyard.js'),
        readProjectFile('api/discord-asset.js')
    ]);

    assert.match(script, /\/api\/lanyard\?id=/);
    assert.match(script, /\/api\/discord-asset\?url=/);
    assert.doesNotMatch(script, /wss:\/\/api\.lanyard\.rest/);
    assert.match(lanyardProxy, /SNOWFLAKE_RE/);
    assert.match(assetProxy, /ALLOWED_HOSTS/);
    assert.match(assetProxy, /parsed\.protocol !== 'https:'/);
    assert.match(assetProxy, /ALLOWED_IMAGE_TYPE_RE/);
    assert.match(assetProxy, /X-Content-Type-Options', 'nosniff'/);
    assert.ok(
        script.indexOf('let isFetchingLanyard') < script.indexOf('updateDiscordStatus();'),
        'updateDiscordStatus() must run after its module-level state is initialized'
    );
});
