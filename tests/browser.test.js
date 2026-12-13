const assert = require('node:assert/strict');
const { createReadStream, mkdirSync, statSync } = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright-core');

const root = path.resolve(__dirname, '..');
const resultsDir = path.join(root, 'test-results');
const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg'
};

let server;
let browser;
let base;

before(async () => {
    server = http.createServer((req, res) => {
        const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        let file = path.resolve(root, `.${urlPath}`);
        if (!file.startsWith(root + path.sep) && file !== root) {
            res.writeHead(403).end();
            return;
        }
        try {
            if (statSync(file).isDirectory()) file = path.join(file, 'index.html');
            statSync(file);
        } catch {
            res.writeHead(404).end();
            return;
        }
        res.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' });
        createReadStream(file).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${server.address().port}/`;
    browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
});

after(async () => {
    await browser?.close();
    await new Promise(resolve => server ? server.close(resolve) : resolve());
});

// Opens the site with outside requests (fonts, analytics) blocked so results are repeatable,
// and saves a screenshot to test-results/ if the check fails.
async function withPage(name, { width = 1280, url = '' } = {}, check) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
    const page = await context.newPage();
    const problems = [];
    page.on('pageerror', error => problems.push(error.message));
    page.on('response', response => {
        if (response.url().startsWith(base) && response.status() >= 400) {
            problems.push(`${response.status()} ${response.url()}`);
        }
    });
    try {
        await page.goto(base + url, { waitUntil: 'load' });
        await check(page, problems);
    } catch (error) {
        mkdirSync(resultsDir, { recursive: true });
        await page.screenshot({ path: path.join(resultsDir, `${name.replace(/[^\w-]+/g, '-')}.png`), fullPage: true }).catch(() => {});
        throw error;
    } finally {
        await context.close();
    }
}

for (const lang of ['en', 'es']) {
    for (const width of [1280, 320]) {
        test(`${lang} at ${width}px loads without errors or sideways scrolling`, () =>
            withPage(`load-${lang}-${width}`, { width, url: `?lang=${lang}` }, async (page, problems) => {
                assert.equal(await page.evaluate(() => document.documentElement.lang), lang);
                assert.deepEqual(problems, []);
                const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
                assert.ok(overflow <= 0, `Page is ${overflow}px wider than the screen`);
            }));
    }
}

test('the language switch changes the text and URL, and is remembered on the next visit', () =>
    withPage('language-switch', {}, async page => {
        const link = page.locator('[data-i18n="ai-card3-link1"]');
        await page.click('#lang-toggle');
        assert.equal(await link.innerText(), 'Ver la sesión →');
        assert.equal(new URL(page.url()).searchParams.get('lang'), 'es');
        await page.goto(base, { waitUntil: 'load' });
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
        await page.click('#lang-toggle');
        assert.equal(await link.innerText(), 'Watch the Session →');
        assert.equal(new URL(page.url()).searchParams.get('lang'), null);
    }));

test('the phone menu opens, and Escape closes it and returns focus to the menu button', () =>
    withPage('phone-menu', { width: 390 }, async page => {
        const toggle = page.locator('.nav-toggle');
        await toggle.click();
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
        await page.locator('.nav-menu a[href="#speaking"]').waitFor({ state: 'visible' });
        await page.keyboard.press('Escape');
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        assert.ok(await toggle.evaluate(el => el === document.activeElement), 'Focus should return to the menu button');
    }));

test('a gallery photo opens in the photo viewer, and Escape closes it', () =>
    withPage('photo-viewer', {}, async page => {
        const photo = page.locator('.gallery-item img').first();
        await photo.click();
        await page.locator('#lightbox.active').waitFor();
        assert.equal(await page.locator('#lightbox img').getAttribute('alt'), await photo.getAttribute('alt'));
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#lightbox.active').count(), 0);
    }));
