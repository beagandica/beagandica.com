const assert = require('node:assert/strict');
const { createReadStream, mkdirSync, readFileSync, statSync } = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright-core');

const root = path.resolve(__dirname, '..');
const resultsDir = path.join(root, 'test-results');
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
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
// and saves a screenshot to test-results/ if the check fails. The browser language is fixed to
// en-US by default, so a computer set to Spanish gets the same results.
async function withPage(name, { width = 1280, url = '', setup, javaScriptEnabled = true, locale = 'en-US' } = {}, check) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', javaScriptEnabled, locale });
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
    await setup?.(context);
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

// Tests block web fonts, and Linux and Windows fall back to fonts of different widths.
// Verdana (Windows) and DejaVu Sans (Linux) are both wide, so this catches layouts that only fit narrow fonts.
for (const lang of ['en', 'es']) {
    for (const width of [1280, 1201, 320]) {
        test(`${lang} at ${width}px stays within the screen with a wide fallback font`, () =>
            withPage(`wide-font-${lang}-${width}`, { width, url: `?lang=${lang}` }, async page => {
                await page.addStyleTag({ content: '*, *::before, *::after { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
                const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
                assert.ok(overflow <= 0, `Page is ${overflow}px wider than the screen`);
            }));
    }
}

// Spanish text is longer. The hero photo must not grow to match it, or Spanish looks zoomed in.
test('the hero photo is the same size in English and Spanish', async () => {
    for (const [width, height] of [[1024, 768], [1200, 800], [1280, 720], [1366, 657], [1440, 900]]) {
        const sizes = {};
        for (const lang of ['en', 'es']) {
            await withPage(`hero-size-${lang}-${width}`, { width, url: `?lang=${lang}` }, async page => {
                await page.setViewportSize({ width, height });
                sizes[lang] = await page.locator('.hero-photo').evaluate(el => {
                    const box = el.getBoundingClientRect();
                    return `${Math.round(box.width)}x${Math.round(box.height)}`;
                });
            });
        }
        assert.equal(sizes.es, sizes.en, `At ${width}x${height}`);
    }
});

// Common laptop and tablet screens, after the browser bar takes its space. Uses the wide fallback font as the worst case.
for (const lang of ['en', 'es']) {
    test(`${lang}: the hero buttons show without scrolling on laptop and tablet screens`, () =>
        withPage(`hero-buttons-${lang}`, { url: `?lang=${lang}` }, async page => {
            await page.addStyleTag({ content: '*, *::before, *::after { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
            for (const [width, height] of [[1024, 768], [1201, 680], [1280, 680], [1280, 720], [1366, 657], [1440, 780], [1536, 730]]) {
                await page.setViewportSize({ width, height });
                const bottom = await page.locator('.hero .actions').evaluate(el => el.getBoundingClientRect().bottom);
                assert.ok(bottom <= height, `At ${width}x${height} the buttons end at ${Math.round(bottom)}px`);
            }
        }));
}

// Phones show the hero text before the photo, so the main button shows without scrolling on common phones
// (the height left after the browser bars). Uses the wide fallback font as the worst case.
for (const lang of ['en', 'es']) {
    test(`${lang}: the main hero button shows without scrolling on common phones`, () =>
        withPage(`hero-phone-${lang}`, { width: 390, url: `?lang=${lang}` }, async page => {
            await page.addStyleTag({ content: '*, *::before, *::after { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
            for (const [width, height] of [[390, 664], [412, 740]]) {
                await page.setViewportSize({ width, height });
                const bottom = await page.locator('.hero .btn-red').evaluate(el => el.getBoundingClientRect().bottom);
                assert.ok(bottom <= height, `At ${width}x${height} the button ends at ${Math.round(bottom)}px`);
            }
        }));
}

// A phone turned sideways has little height. The open menu should stay one column and scroll.
for (const lang of ['en', 'es']) {
    test(`${lang}: the open phone menu stays one column on short screens`, () =>
        withPage(`short-menu-${lang}`, { width: 390, url: `?lang=${lang}` }, async page => {
            for (const [width, height] of [[390, 320], [844, 390]]) {
                await page.setViewportSize({ width, height });
                if (await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.click('.nav-toggle');
                await page.locator('.nav-menu a[href="#speaking"]').waitFor({ state: 'visible' });
                const links = await page.locator('.nav-menu a').evaluateAll(els => els.map(el => el.getBoundingClientRect()).map(r => ({ left: Math.round(r.left), right: r.right })));
                assert.equal(new Set(links.map(link => link.left)).size, 1, `At ${width}x${height} the links are in more than one column`);
                assert.ok(links.every(link => link.right <= width), `At ${width}x${height} a link is off the screen`);
            }
        }));
}

test('the language switch changes the text and URL, and is remembered on the next visit', () =>
    withPage('language-switch', {}, async page => {
        const link = page.locator('[data-i18n="ai-card3-link1"]');
        await page.click('#lang-toggle');
        assert.equal(await link.textContent(), 'Ver');
        assert.equal(new URL(page.url()).searchParams.get('lang'), 'es');
        await page.goto(base, { waitUntil: 'load' });
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
        await page.click('#lang-toggle');
        assert.equal(await link.textContent(), 'Watch');
        assert.equal(new URL(page.url()).searchParams.get('lang'), 'en');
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

for (const lang of ['en', 'es']) {
    test(`${lang}: after opening the phone menu with the keyboard, Tab goes to the first menu link`, () =>
        withPage(`phone-menu-keyboard-${lang}`, { width: 390, url: `?lang=${lang}` }, async page => {
            await page.locator('.nav-toggle').focus();
            await page.keyboard.press('Enter');
            await page.locator('.nav-menu a[href="#speaking"]').waitFor({ state: 'visible' });
            await page.keyboard.press('Tab');
            assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), '#speaking');
        }));
}

// Menu links move keyboard focus to the section heading, so the next Tab continues from that section.
test('a menu link moves keyboard focus to that section, on desktop and in the phone menu', async () => {
    await withPage('nav-focus-desktop', {}, async page => {
        await page.locator('.nav-menu a[href="#built"]').focus();
        await page.keyboard.press('Enter');
        assert.deepEqual(await page.evaluate(() => [document.activeElement.tagName, document.activeElement.closest('section')?.id]), ['H2', 'built']);
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.closest('section')?.id), 'built');
    });
    await withPage('nav-focus-phone', { width: 390 }, async page => {
        await page.locator('.nav-toggle').click();
        await page.locator('.nav-menu a[href="#about"]').waitFor({ state: 'visible' });
        await page.locator('.nav-menu a[href="#about"]').focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('.nav-toggle').getAttribute('aria-expanded'), 'false');
        assert.equal(await page.evaluate(() => document.activeElement.closest('section')?.id), 'about');
    });
});

test('a gallery photo opens in the photo viewer, and Escape closes it', () =>
    withPage('photo-viewer', {}, async page => {
        const photo = page.locator('.gallery-item img').first();
        await photo.click();
        await page.locator('#lightbox.active').waitFor();
        assert.equal(await page.locator('#lightbox img').getAttribute('alt'), await photo.getAttribute('alt'));
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#lightbox.active').count(), 0);
    }));

// Issue #11: analytics should count a visitor's switch, not page setup.
async function countLanguageEvents(context) {
    await context.addInitScript(() => {
        window.__languageEvents = 0;
        window.addEventListener('language-change', () => window.__languageEvents++);
    });
}

function languageCounts(page) {
    return page.evaluate(() => ({
        ga: (window.dataLayer || []).filter(args => args[0] === 'event' && args[1] === 'language_switch').length,
        custom: window.__languageEvents
    }));
}

test('page setup never counts as a language switch in analytics', () =>
    withPage('analytics-setup', { setup: countLanguageEvents }, async page => {
        assert.deepEqual(await languageCounts(page), { ga: 0, custom: 0 }, 'fresh English visit');
        await page.goto(`${base}?lang=es`, { waitUntil: 'load' });
        assert.deepEqual(await languageCounts(page), { ga: 0, custom: 0 }, 'visit with ?lang=es');
        await page.goto(base, { waitUntil: 'load' });
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
        assert.deepEqual(await languageCounts(page), { ga: 0, custom: 0 }, 'visit using the saved preference');
    }));

test('each click on the language switch counts exactly one switch', () =>
    withPage('analytics-click', { setup: countLanguageEvents }, async page => {
        await page.click('#lang-toggle');
        assert.deepEqual(await languageCounts(page), { ga: 1, custom: 1 });
        await page.evaluate(() => setLanguage(document.documentElement.lang, { userInitiated: true }));
        assert.deepEqual(await languageCounts(page), { ga: 1, custom: 1 }, 'reapplying the current language');
        await page.click('#lang-toggle');
        assert.deepEqual(await languageCounts(page), { ga: 2, custom: 2 });
    }));

test('the language switch still works when analytics is missing', () =>
    withPage('analytics-missing', {
        setup: async context => {
            await countLanguageEvents(context);
            await context.route(`${base}`, async route => {
                const response = await route.fetch();
                const body = (await response.text()).replace(/<script async src="https:\/\/www\.googletagmanager\.com[\s\S]*?<\/script>\s*<script>[\s\S]*?<\/script>/, '');
                await route.fulfill({ response, body });
            });
        }
    }, async (page, problems) => {
        assert.equal(await page.evaluate(() => typeof gtag), 'undefined');
        await page.click('#lang-toggle');
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
        assert.equal((await languageCounts(page)).custom, 1);
        assert.deepEqual(problems, []);
    }));

// Visitors whose browser prefers Spanish see Spanish, unless they chose a language themselves.
const htmlLang = page => page.evaluate(() => document.documentElement.lang);
const savedChoice = page => page.evaluate(() => localStorage.getItem('chosen-lang'));
const setBrowserLanguages = languages => context => context.addInitScript(list => {
    Object.defineProperty(navigator, 'languages', { configurable: true, get: () => list });
}, languages);

test('a Spanish browser opens the page in Spanish without saving it, changing the address, or counting a switch', () =>
    withPage('browser-es', { locale: 'es-MX', setup: countLanguageEvents }, async (page, problems) => {
        assert.equal(await htmlLang(page), 'es');
        assert.equal(await page.locator('.skip-link').textContent(), 'Saltar al contenido principal');
        assert.ok(await page.locator('.lang-option[data-lang="es"]').evaluate(el => el.classList.contains('active')));
        assert.equal(new URL(page.url()).search, '', 'The address stays the same, so shared links follow each reader\'s browser');
        assert.equal(await savedChoice(page), null);
        assert.deepEqual(await languageCounts(page), { ga: 0, custom: 0 });
        assert.deepEqual(problems, []);
    }));

test('an English browser and a browser in another language open the page in English', async () => {
    await withPage('browser-en', { locale: 'en-US' }, async page => {
        assert.equal(await htmlLang(page), 'en');
    });
    await withPage('browser-de', { locale: 'de-DE', setup: setBrowserLanguages(['de-DE', 'fr']) }, async page => {
        assert.equal(await htmlLang(page), 'en');
    });
});

test('the first site language in the browser list wins', async () => {
    await withPage('browser-fr-es', { setup: setBrowserLanguages(['fr-FR', 'es-419', 'en']) }, async page => {
        assert.equal(await htmlLang(page), 'es');
    });
    await withPage('browser-fr-en', { setup: setBrowserLanguages(['fr-FR', 'en-GB', 'es']) }, async page => {
        assert.equal(await htmlLang(page), 'en');
    });
});

test('a visitor\'s own choice beats the browser language', () =>
    withPage('browser-es-choice', { locale: 'es-ES', setup: countLanguageEvents }, async page => {
        assert.equal(await htmlLang(page), 'es');
        await page.click('#lang-toggle');
        assert.equal(await htmlLang(page), 'en');
        assert.equal(await savedChoice(page), 'en');
        assert.deepEqual(await languageCounts(page), { ga: 1, custom: 1 }, 'The click counts once');

        await page.goto(base, { waitUntil: 'load' });
        assert.equal(await htmlLang(page), 'en', 'The saved choice wins on the next visit');
        await page.evaluate(() => localStorage.clear());
        await page.goto(`${base}?lang=en`, { waitUntil: 'load' });
        assert.equal(await htmlLang(page), 'en', 'A ?lang= link wins');
    }));

test('English saved by older versions of the site does not block the browser language', () =>
    withPage('browser-es-old-key', {
        locale: 'es-MX',
        setup: context => context.addInitScript(() => localStorage.setItem('preferred-lang', 'en'))
    }, async page => {
        assert.equal(await htmlLang(page), 'es');
    }));

test('a Spanish browser still gets Spanish when storage is blocked, and a click on English survives a reload', () =>
    withPage('browser-es-storage-blocked', {
        locale: 'es-MX',
        setup: context => context.addInitScript(() => {
            Object.defineProperty(window, 'localStorage', {
                configurable: true,
                get() { throw new DOMException('The operation is insecure.', 'SecurityError'); }
            });
        })
    }, async (page, problems) => {
        assert.equal(await htmlLang(page), 'es');
        await page.click('#lang-toggle');
        assert.equal(new URL(page.url()).searchParams.get('lang'), 'en');
        await page.reload({ waitUntil: 'load' });
        assert.equal(await htmlLang(page), 'en', 'The address keeps the choice when storage cannot');
        assert.deepEqual(problems, []);
    }));

// Issue #12: the gallery and photo viewer work with a keyboard.
test('gallery photos open with the keyboard, keep focus in the viewer, and return focus when closed', () =>
    withPage('gallery-keyboard', {}, async page => {
        const isFocused = locator => locator.evaluate(el => el === document.activeElement);
        const photos = page.locator('.gallery-open');
        const close = page.locator('.lightbox-close');
        assert.equal(await photos.count(), 6);
        assert.ok(await photos.evaluateAll(buttons => buttons.every(button => button.tabIndex === 0)), 'Every photo is reachable with Tab');

        await photos.first().focus();
        await page.keyboard.press('Enter');
        await page.locator('#lightbox.active').waitFor();
        assert.ok(await isFocused(close), 'Opening moves focus to the close button');
        assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');
        await page.keyboard.press('Tab');
        assert.ok(await isFocused(close), 'Tab stays in the viewer');
        await page.keyboard.press('Shift+Tab');
        assert.ok(await isFocused(close), 'Shift+Tab stays in the viewer');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#lightbox.active').count(), 0);
        assert.ok(await isFocused(photos.first()), 'Escape returns focus to the photo');
        assert.equal(await page.evaluate(() => document.body.style.overflow), '');

        await photos.nth(1).focus();
        await page.keyboard.press('Space');
        await page.locator('#lightbox.active').waitFor();
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('#lightbox.active').count(), 0, 'The close button works with the keyboard');
        assert.ok(await isFocused(photos.nth(1)));

        await photos.nth(2).click();
        await page.locator('#lightbox.active').waitFor();
        await page.mouse.click(5, 450);
        assert.equal(await page.locator('#lightbox.active').count(), 0, 'Clicking outside the photo still closes the viewer');
    }));

// Issue #16: Spanish labels for the viewer, speaking roles, and media descriptions.
test('Spanish pages use Spanish labels and keep original titles in their own language', () =>
    withPage('spanish-labels', { url: '?lang=es' }, async page => {
        assert.equal(await page.getAttribute('#lightbox', 'aria-label'), 'Visor de fotos');
        assert.equal(await page.getAttribute('.lightbox-close', 'aria-label'), 'Cerrar');
        assert.equal(await page.locator('[data-i18n="speaking-role-featured"]').textContent(), 'Oradora destacada');
        assert.equal(await page.locator('.skip-link').textContent(), 'Saltar al contenido principal');
        assert.equal(await page.locator('[data-i18n="media-marie-claire"]').innerText(), 'En la edición de marzo de 2020');
        assert.equal(await page.locator('.press a[href*="PjoXOjjwMLs"]').getAttribute('lang'), 'en');
        assert.equal(await page.locator('.press a', { hasText: 'El camino de una joven venezolana' }).getAttribute('lang'), 'es');

        await page.locator('.gallery-open').first().click();
        await page.evaluate(() => setLanguage('en', { userInitiated: true }));
        assert.equal(await page.getAttribute('.lightbox-close', 'aria-label'), 'Close', 'Labels update while the viewer is open');
        assert.equal(await page.getAttribute('#lightbox', 'aria-label'), 'Photo viewer');
    }));

// Issue #13: text contrast. axe-core can't measure text on gradients; those were checked by hand (see README).
for (const lang of ['en', 'es']) {
    for (const width of [1280, 390]) {
        test(`${lang} at ${width}px has no text contrast problems axe-core can detect`, () =>
            withPage(`contrast-${lang}-${width}`, { width, url: `?lang=${lang}` }, async page => {
                await page.addStyleTag({ content: '.fade-in { opacity: 1 !important; transform: none !important; }' });
                await page.addScriptTag({ content: axeSource });
                const result = await page.evaluate(() => axe.run(document, { runOnly: ['color-contrast'] }));
                const failures = result.violations.flatMap(v => v.nodes.map(node =>
                    `${node.target.join(' ')}: ${node.any[0]?.data?.contrastRatio}:1`));
                assert.deepEqual(failures, []);
            }));
    }
}

// Issue #14: the menu keeps working when optional features fail, and without JavaScript.
async function openPhoneMenu(page) {
    const toggle = page.locator('.nav-toggle');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    await page.locator('.nav-menu a[href="#speaking"]').waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
}

test('the menu and language switch work when the browser blocks storage', () =>
    withPage('storage-blocked', {
        width: 390,
        setup: context => context.addInitScript(() => {
            Object.defineProperty(window, 'localStorage', {
                configurable: true,
                get() { throw new DOMException('The operation is insecure.', 'SecurityError'); }
            });
        })
    }, async (page, problems) => {
        assert.deepEqual(problems, []);
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
        await openPhoneMenu(page);

        await page.click('#lang-toggle');
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
        assert.equal(new URL(page.url()).searchParams.get('lang'), 'es');

        await page.goto(base, { waitUntil: 'load' });
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'en', 'Nothing was saved, so the next visit is English');
        await page.goto(`${base}?lang=es`, { waitUntil: 'load' });
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'es', 'The URL still picks the language');
        assert.deepEqual(problems, []);
    }));

test('if translations fail to load, the English page and the menu still work', () =>
    withPage('translations-missing', {
        width: 390,
        url: '?lang=es',
        setup: context => context.route(url => url.pathname === '/translations.js', route => route.abort())
    }, async (page, problems) => {
        assert.deepEqual(problems, []);
        assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
        assert.equal(await page.locator('.skip-link').textContent(), 'Skip to main content');
        assert.ok(await page.locator('#lang-toggle').isHidden(), 'The language switch is hidden because it cannot work');
        await openPhoneMenu(page);
        assert.deepEqual(problems, []);
    }));

for (const width of [1280, 390]) {
    test(`with JavaScript off at ${width}px, every menu link is visible and usable`, () =>
        withPage(`no-js-${width}`, { width, javaScriptEnabled: false }, async page => {
            assert.ok(await page.locator('html.no-js').count(), 'The page knows JavaScript is off');
            const links = page.locator('.nav-menu a');
            assert.equal(await links.count(), 7);
            for (const link of await links.all()) {
                assert.ok(await link.isVisible(), `${await link.textContent()} should be visible`);
            }
            assert.ok(await page.locator('.nav-toggle').isHidden(), 'The menu button needs JavaScript, so it is hidden');
            assert.ok(await page.locator('#lang-toggle').isHidden(), 'The language switch needs JavaScript, so it is hidden');

            const layout = await page.evaluate(() => ({
                overflow: document.documentElement.scrollWidth - window.innerWidth,
                navBottom: document.querySelector('.navbar').getBoundingClientRect().bottom,
                heroTextTop: document.querySelector('.hero h1').getBoundingClientRect().top
            }));
            assert.ok(layout.overflow <= 0, `Page is ${layout.overflow}px wider than the screen`);
            assert.ok(layout.heroTextTop >= layout.navBottom, 'The menu does not cover the page title');

            await page.locator('.nav-menu a[href="#speaking"]').click();
            await page.waitForFunction(() => location.hash === '#speaking');
            const speakingTop = await page.locator('#speaking').evaluate(el => el.getBoundingClientRect().top);
            const navBottom = await page.locator('.navbar').evaluate(el => el.getBoundingClientRect().bottom);
            assert.ok(speakingTop >= navBottom - 1, 'The menu does not cover the section it jumped to');
        }));
}

// Issue #15: a main landmark and a skip link for keyboard users.
test('the skip link appears on Tab and moves focus to the main content', () =>
    withPage('skip-link', {}, async page => {
        const skip = page.locator('.skip-link');
        const isFocused = locator => locator.evaluate(el => el === document.activeElement);
        const onScreen = () => skip.evaluate(el => {
            const box = el.getBoundingClientRect();
            return box.bottom > 0 && document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) === el;
        });
        assert.equal(await onScreen(), false, 'Hidden until it gets focus');

        await page.locator('#gallery').scrollIntoViewIfNeeded();
        await page.keyboard.press('Tab');
        assert.ok(await isFocused(skip), 'The skip link is the first stop');
        assert.ok(await onScreen(), 'Visible above the navbar when focused');

        await page.keyboard.press('Enter');
        assert.ok(await isFocused(page.locator('#main-content')), 'Focus moves to the main content');
        await page.waitForFunction(() => window.scrollY === 0);
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.closest('section')?.id), 'home', 'The next Tab lands in the first section');
        assert.equal(await page.evaluate(() => document.activeElement.closest('nav')), null);
    }));

test('the skip link closes the open phone menu so the content is not covered', () =>
    withPage('skip-link-menu-open', { width: 390 }, async page => {
        const toggle = page.locator('.nav-toggle');
        await toggle.click();
        await page.locator('.nav-menu a[href="#speaking"]').waitFor({ state: 'visible' });
        await page.locator('.skip-link').focus();
        await page.keyboard.press('Enter');
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        await page.locator('.nav-menu a[href="#speaking"]').waitFor({ state: 'hidden' });
        assert.ok(await page.locator('#main-content').evaluate(el => el === document.activeElement), 'Focus moves to the main content');
    }));

for (const lang of ['en', 'es']) {
    for (const width of [1280, 390]) {
        test(`${lang} at ${width}px passes axe-core landmark and skip link checks`, () =>
            withPage(`landmarks-${lang}-${width}`, { width, url: `?lang=${lang}` }, async page => {
                assert.equal(await page.locator('main, [role="main"]').count(), 1);
                assert.equal(await page.locator('main nav, main footer').count(), 0, 'Navbar and footer stay outside main');
                await page.addScriptTag({ content: axeSource });
                const result = await page.evaluate(() => axe.run(document, {
                    runOnly: ['landmark-one-main', 'landmark-no-duplicate-main', 'landmark-main-is-top-level', 'region', 'bypass', 'skip-link']
                }));
                const failures = result.violations.flatMap(v => v.nodes.map(node => `${v.id}: ${node.target.join(' ')}`));
                assert.deepEqual(failures, []);
            }));
    }
}
