// ===== Language Toggle =====
// Language is optional. If translations.js fails to load, the English HTML stays and the toggle is hidden.
const hasTranslations = typeof translations === 'object' && translations !== null;
// Holds only a language the visitor chose. The old 'preferred-lang' key is ignored because
// earlier versions saved English on every visit, even without a choice.
const languageStorageKey = 'chosen-lang';

// Some browsers block storage. Saving the language is nice to have, so a blocked read returns null
// and a blocked write returns false instead of stopping the rest of the page.
function readSavedLanguage() {
    try {
        return window.localStorage.getItem(languageStorageKey);
    } catch {
        return null;
    }
}

function saveLanguage(lang) {
    try {
        window.localStorage.setItem(languageStorageKey, lang);
        return true;
    } catch {
        return false;
    }
}

function isSupportedLanguage(lang) {
    return hasTranslations && Object.prototype.hasOwnProperty.call(translations, lang);
}

// Returns the first site language in the visitor's browser language list, for example 'es' for 'es-MX'.
function readBrowserLanguage() {
    try {
        const list = navigator.languages?.length ? navigator.languages : [navigator.language];
        for (const tag of list) {
            const base = String(tag ?? '').toLowerCase().split(/[-_]/)[0];
            if (isSupportedLanguage(base)) return base;
        }
    } catch {
        // Fall through to the default language.
    }
    return null;
}

// Only a visitor's click counts as a language switch in analytics, never the initial page setup.
// remember: false shows the language without saving it or changing the address, for automatic choices.
function setLanguage(lang, { userInitiated = false, remember = true } = {}) {
    if (!isSupportedLanguage(lang)) {
        throw new RangeError(`Unsupported language: ${lang}`);
    }
    const previousLang = document.documentElement.lang;

    // Swap text content
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            el.innerHTML = translations[lang][key];
        }
    });

    // Swap aria-labels
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria');
        if (translations[lang] && translations[lang][key]) {
            el.setAttribute('aria-label', translations[lang][key]);
        }
    });

    // Swap image alt text
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
        const key = el.getAttribute('data-i18n-alt');
        if (translations[lang] && translations[lang][key]) {
            el.setAttribute('alt', translations[lang][key]);
        }
    });

    // Swap SEO meta tags
    const metaMap = {
        'meta-description': { sel: '#meta-description', attr: 'content' },
        'meta-og-title': { sel: '#meta-og-title', attr: 'content' },
        'meta-og-description': { sel: '#meta-og-description', attr: 'content' },
        'meta-twitter-title': { sel: '#meta-twitter-title', attr: 'content' },
        'meta-twitter-description': { sel: '#meta-twitter-description', attr: 'content' },
        'meta-title': { sel: null, attr: null }
    };
    Object.entries(metaMap).forEach(([key, cfg]) => {
        if (translations[lang] && translations[lang][key]) {
            if (key === 'meta-title') {
                document.title = translations[lang][key];
            } else {
                const el = document.querySelector(cfg.sel);
                if (el) el.setAttribute(cfg.attr, translations[lang][key]);
            }
        }
    });

    // Update HTML lang attribute
    document.documentElement.lang = lang;

    // Update toggle button active state
    document.querySelectorAll('.lang-option').forEach(opt => {
        opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
    });

    if (remember) {
        saveLanguage(lang);

        // Keep the choice in the address too, so it survives a reload when storage is blocked.
        const url = new URL(window.location);
        url.searchParams.set('lang', lang);
        history.replaceState(null, '', url);
    }

    if (!userInitiated || previousLang === lang) return;

    // Analytics: dispatch custom event for any analytics tool to pick up
    window.dispatchEvent(new CustomEvent('language-change', {
        detail: { language: lang, timestamp: new Date().toISOString() }
    }));

    // GA4 support: send event if gtag is available
    if (typeof gtag === 'function') {
        gtag('event', 'language_switch', {
            language: lang,
            page_location: window.location.href
        });
    }
}

const langToggle = document.getElementById('lang-toggle');

if (hasTranslations) {
    langToggle?.addEventListener('click', () => {
        const current = document.documentElement.lang;
        setLanguage(current === 'en' ? 'es' : 'en', { userInitiated: true });
    });
} else if (langToggle) {
    langToggle.hidden = true;
}

// Apply language on load: URL param > saved choice > browser language > default (en).
// The URL and a saved choice are the visitor's own picks, so they are kept. The browser language and
// the default are not saved, so the visitor's browser setting can still apply on the next visit.
// A failure here must not stop the menu and the rest of the page from setting up.
try {
    if (hasTranslations) {
        const urlLang = new URLSearchParams(window.location.search).get('lang');
        const chosenLang = [urlLang, readSavedLanguage()].find(isSupportedLanguage);
        if (chosenLang) {
            setLanguage(chosenLang);
        } else {
            setLanguage(readBrowserLanguage() ?? 'en', { remember: false });
        }
    }
} catch (error) {
    console.error('Language setup failed; showing the English page.', error);
}

// ===== Navigation Toggle =====
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileNavigation = window.matchMedia('(max-width: 1200px)');

function setMenuOpen(isOpen) {
    navMenu.classList.toggle('active', isOpen);
    navToggle.classList.toggle('active', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
}

navToggle?.addEventListener('click', () => {
    setMenuOpen(!navMenu.classList.contains('active'));
});

// Close menu when clicking a link
document.querySelectorAll('.nav-menu a').forEach(link => {
    link.addEventListener('click', () => {
        setMenuOpen(false);
    });
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navMenu.classList.contains('active')) {
        setMenuOpen(false);
        navToggle.focus();
    }
});

mobileNavigation.addEventListener('change', () => setMenuOpen(false));

// ===== Navbar Scroll Effect =====
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// ===== Smooth Scroll for Anchor Links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        const target = href === '#' ? document.documentElement : document.getElementById(href.slice(1));
        if (target) {
            e.preventDefault();
            // Close the phone menu first so it doesn't cover where we land (the skip link can be used while it's open).
            if (navMenu?.classList.contains('active')) setMenuOpen(false);
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: reducedMotion.matches ? 'auto' : 'smooth'
            });

            // Move keyboard focus to where the link points, so the next Tab starts there.
            // Sections get focus on their heading, so screen readers announce a short name.
            if (target !== document.documentElement && target.getAttribute('aria-hidden') !== 'true') {
                const focusTarget = target.hasAttribute('tabindex') ? target : (target.querySelector('h1, h2') || target);
                if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
                focusTarget.focus({ preventScroll: true });
            }
        }
    });
});

// ===== Fade In Animation on Scroll =====
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
};

const fadeInObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            fadeInObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

// Add fade-in class to elements
document.querySelectorAll('.section-header, .about-text, .topic-card, .stat-card, .nuevo-text, .ai-card').forEach(el => {
    el.classList.add('fade-in');
    fadeInObserver.observe(el);
});

// ===== Counter Animation =====
const counters = document.querySelectorAll('.highlight-number, .stat-number');

const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

counters.forEach(counter => counterObserver.observe(counter));

function animateCounter(element) {
    if (reducedMotion.matches) return;

    const text = element.textContent;
    const hasPlus = text.includes('+');
    const number = parseInt(text.replace(/[^0-9]/g, ''));
    
    if (isNaN(number)) return;
    
    let current = 0;
    const increment = number / 50;
    const duration = 1500;
    const stepTime = duration / 50;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= number) {
            element.textContent = number.toLocaleString() + (hasPlus ? '+' : '');
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString() + (hasPlus ? '+' : '');
        }
    }, stepTime);
}

// ===== Parallax Effect on Hero =====
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero');
    const scrolled = window.pageYOffset;
    
    if (hero && !reducedMotion.matches && scrolled < window.innerHeight) {
        hero.style.backgroundPositionY = scrolled * 0.5 + 'px';
    }
});

// ===== Active Navigation Link =====
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        
        if (window.pageYOffset >= sectionTop && window.pageYOffset < sectionTop + sectionHeight) {
            current = section.getAttribute('id');
        }
    });
    
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});

// ===== Gallery Lightbox =====
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox?.querySelector('img');
const lightboxCaption = lightbox?.querySelector('.lightbox-caption');
const lightboxClose = lightbox?.querySelector('.lightbox-close');
let lightboxOpener = null;

document.querySelectorAll('.gallery-open').forEach(button => {
    button.addEventListener('click', () => {
        const img = button.querySelector('img');
        if (!lightbox || !img) return;
        lightboxOpener = button;
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = img.alt;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
        lightboxClose.focus();
    });
});

function closeLightbox() {
    if (!lightbox?.classList.contains('active')) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    lightboxOpener?.focus();
    lightboxOpener = null;
}

lightboxClose?.addEventListener('click', closeLightbox);

lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
    if (!lightbox?.classList.contains('active')) return;
    if (e.key === 'Escape') {
        closeLightbox();
    } else if (e.key === 'Tab') {
        // The close button is the only control in the viewer, so keep focus there.
        e.preventDefault();
        lightboxClose.focus();
    }
});
