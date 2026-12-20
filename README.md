# Bea Mendez Gandica - Personal Portfolio Website

![Website Preview](assets/images/bea-prof-1.png)

A bilingual personal website for **Bea Mendez Gandica**, Senior Program Manager at Microsoft and Founder & CEO of Nuevo Foundation. The central message, "I build platforms that widen access," connects her cloud platform work, open learning resources, and leadership approach.

## 🌟 About

This website tells the story of Bea Mendez Gandica, a Venezuelan-American technology leader who has dedicated her career to breaking barriers and creating opportunities for underrepresented communities in STEM. Born in San Cristóbal, Venezuela, and now making history in the United States, this portfolio showcases her journey from immigrant to industry leader.

### Key Highlights
- **23,832+ students** taught, using the student count on Nuevo Foundation's homepage
- **41 workshop countries and territories** (35 countries + 6 territories), using the detailed 4/13/2026 global reach post
- **86 countries + 6 territories reached** through workshops and website visits combined, not a workshop attendance count
- **First Venezuelan-American** to have a statue in the United States (Smithsonian AAAS IF/THEN Collection)
- **12+ years** at Microsoft as a Program Manager
- **Founder & CEO** of Nuevo Foundation (2018-present)
- **International speaker** and STEM advocate, including GitHub Universe 2026 (Featured Speaker: I made my Octolamp think with GitHub Copilot CLI hooks and How to turn your team's repeated workflows into GitHub Copilot CLI skills)

## 🚀 Features

### ✨ Modern Design
- **Responsive Layout**: Optimized for all device sizes (mobile, tablet, desktop)
- **"The Stage" design**: Dark page, black and white photos, and one red-orange accent. Large condensed headings, like a festival poster.
- **Accessibility**: Semantic HTML and ARIA labels for screen readers
- **Performance Optimized**: Fast loading with optimized images and assets

### 🎯 Content Sections
- **Hero**: Name, roles, and a photo from Microsoft Aspire Talks
- **The lineup (Speaking)**: Conferences, universities, and Microsoft and media work, sized like a festival poster
- **Talks I give**: Technical and personal talk topics, kept high-level, plus the formats and languages they come in
- **Photos**: A strip of event photos that open in a photo viewer
- **About**: Personal story, key numbers, and three leadership lessons
- **Built with AI**: Projects with links to try them or see the code
- **Work with me**: Program management, STEM workshops and mentorship
- **Nuevo Foundation**: The nonprofit, its numbers, and their sources
- **Recognition**: The statue, awards, and press
- **Contact**: LinkedIn, Linktree, and Instagram

### 🛠️ Technical Features
- **Smooth Scrolling**: Enhanced navigation experience
- **Mobile Menu**: Responsive hamburger navigation. With JavaScript off, the links show as a simple list instead.
- **Keyboard Friendly**: A "Skip to main content" link appears on the first Tab and jumps past the menu
- **Fails Safely**: If the browser blocks storage or `translations.js` doesn't load, the menu still works and the English page stays
- **Number Animation**: The impact numbers count up when they scroll into view (skipped with reduced motion)
- **Social Sharing**: Open Graph and Twitter Card meta tags
- **SEO Optimized**: Proper meta descriptions and structured content
- **Bilingual Content**: English and Spanish text, accessible labels, and metadata
- **Language Choice**: The page opens in Spanish when the visitor's browser lists Spanish before English. A `?lang=` link or a click on the EN / ES switch wins over that, and only those choices are saved.
- **Lightweight Photos**: Resized WebP images, lazy-loaded below the hero

## 💻 Technology Stack

### Frontend
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Custom properties, Flexbox, Grid, and animations
- **Vanilla JavaScript**: No frameworks - pure, lightweight JS
- **Google Fonts**: Big Shoulders Display (headings) and Barlow (text)

### Design System
- **Color Palette**: Near-black (#111111), warm white (#f4f1ec), and red-orange (#ff4d2e). The Nuevo Foundation section uses red-orange as its background.
- **Photos**: Shown in black and white with a CSS filter, including in the photo viewer. Some photos have strong colored backgrounds.
- **Typography**: Condensed uppercase headings with a plain, readable text font
- **Component-based CSS**: Modular and maintainable styles

## 📁 Project Structure

```
beagandica.com/
├── .github/
│   └── workflows/
│       └── static.yml  # Runs the tests, then deploys to GitHub Pages
├── index.html          # Main HTML file
├── styles.css          # All CSS styles and animations
├── script.js           # JavaScript functionality
├── translations.js     # English and Spanish content and metadata
├── tests/
│   ├── site.test.js    # Dependency-free content, asset, and deploy-rule tests
│   └── browser.test.js # Browser tests (needs npm ci)
├── package.json        # Check and test commands; browser test tools
├── assets/
│   └── images/         # Photos and graphics (originals plus the WebP copies the page uses)
│       ├── favicon.png
│       ├── bea-prof-1.png
│       ├── Bea NF_Meany_20250207.jpg
│       ├── Bea NF_Meany_2_20250207.jpg
│       ├── Bea SDCC AI Panel 2025.jpg
│       ├── Bea-statue-PR.jpeg
│       ├── Aspire-Talks-142.jpg
│       ├── Eller_Homecoming_Awards_2023_AZ_Inn_Julius_Schlosburg_20231103_1111.jpg
│       ├── nuevo-logo-horizontal-black.svg  # Official Nuevo Foundation logo, recolored for this site
│       └── NuviGif_Party.gif                # Not used on the page since the redesign
└── README.md           # This documentation
```

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional, for development)

### Installation
1. **Clone the repository**
   ```bash
   git clone https://github.com/beagandica/beagandica.com.git
   cd beagandica.com
   ```

2. **Open the website**
   - **Option A**: Double-click `index.html` to open in your default browser
   - **Option B**: Use a local server for better performance:
     ```bash
     # Using Python
     python -m http.server 8000 --bind 127.0.0.1
     
     # Using Node.js (http-server)
     npx http-server
     
     # Using PHP
     php -S localhost:8000
     ```

3. **View the website**
   - Navigate to `http://localhost:8000` if using a local server
   - Or simply open the file directly in your browser

## 🎨 Customization

### Colors
The website uses CSS custom properties for easy theming. Update these values in `styles.css`:

```css
:root {
    --black: #111111;      /* Page background */
    --white: #f4f1ec;      /* Main text and headings */
    --text-soft: #d8d3cb;  /* Body text */
    --grey: #a8a29a;       /* Small labels */
    --line: #333333;       /* Divider lines */
    --red: #ff4d2e;        /* Accent and the Nuevo Foundation background */
}
```

Every text color passes the 4.5:1 contrast minimum on its background. The browser tests check this with axe-core.

Never use purple anywhere on the site.

### Content
- **Text Content**: Keep the English HTML fallback in `index.html` and both dictionaries in `translations.js` in sync. New `data-i18n`, `data-i18n-alt`, and `data-i18n-aria` keys need entries in both languages.
- **Styles and Scripts**: `index.html` links `styles.css`, `translations.js`, and `script.js` with a `?v=` version made from each file's contents. After you change one of these files, update its `?v=` value. The site tests fail and show the right value if you forget. This makes a new page load its matching files instead of older copies saved in the browser. A browser that still has the old page saved can mix files for up to 10 minutes, until its copy expires.
- **Images**: Keep originals in `assets/images/`. The page uses WebP copies with EXIF orientation applied, a maximum edge of 1600 pixels (960 for the About photo), quality 82, and encoding method 6. Update `width` and `height` in HTML when replacing a photo. Every image below the hero uses lazy loading; the hero does not. Social previews retain the original PNG at an absolute URL.
- **Social Links**: Update the connect section with your preferred contact methods
- **Travel Guides**: The Wanderly "Guides" link points to `https://beagandica.github.io/beaglobaltraveler/`.
- **Impact Figures**: Confirm dates and definitions with Nuevo Foundation before changing counts. The site distinguishes countries reached from countries and territories where workshops were taught.

### Impact sources and definitions

| Figure | Source and meaning |
|---|---|
| 23,832+ students | `https://www.nuevofoundation.org/`, the published student count. Keep the About and Nuevo counters in sync. |
| 41 workshop countries and territories | `https://www.nuevofoundation.org/blog/post/1750`, dated 4/13/2026: 35 countries + 6 territories. Bea confirmed using this detailed breakdown instead of the homepage's 33 + 6 breakdown. |
| 86 countries + 6 territories reached | The same post's deduplicated workshop and website-visitor footprint. Do not describe all these locations as places where students were taught. |
| 7 program languages; 90% say they learned to code | Nuevo Foundation's homepage. The post's languages observed in website analytics measure something different from program languages. |
| 12+ hours saved weekly | Bea's confirmed personal estimate, not a measured result for every user of these tools. |

The Forbes achievement is a **shortlist recognition and invitation** to the 2019 Forbes Under 30 Summit Europe in Berlin, not selection for the published 30 Under 30 list.

### Styling
- **Layout**: Modify CSS Grid and Flexbox properties in `styles.css`
- **Animations**: Adjust transition timings and effects
- **Typography**: Change font families in the Google Fonts import

## 📱 Responsive Design

Layout breakpoints:
- **Navigation**: Collapses into a menu button at 1200px and below, so the longer Spanish labels fit. On short screens the open menu stays one column and scrolls.
- **Hero**: Fills the screen height. On short screens the name and text get smaller, so the buttons show without scrolling on common laptop and tablet screens.
- **Phone and small tablet**: 900px and below. The hero photo moves above the name, and grids become one column.
- **Small phone**: 480px and below. Headings get smaller.

Page photos use optimized WebP copies; full-resolution originals remain available in the repository.

## Local checks

GitHub Actions runs the same checks on every pull request and before every deploy. To run them yourself, install Node.js 24 or newer and run these from the repository folder:

```powershell
npm run check                     # JavaScript syntax
node --test tests\site.test.js    # content, translation, asset, and deploy-rule tests (no install needed)
npm ci                            # one time: installs the browser test tools
npm run test:browser              # browser tests
```

**Site tests** (`tests/site.test.js`) check translation coverage and English fallback consistency, local assets and anchor targets, the travel guide destination, sharing metadata, a combined page-photo budget below 1 MB, style and script versions that match their files, and the deploy rules in the workflow.

**Browser tests** (`tests/browser.test.js`) open the site in a real browser. They check:

- English and Spanish load without errors or sideways scrolling at desktop and 320px phone widths, also with a wide fallback font
- The hero: the photo is the same size in English and Spanish, and the buttons show without scrolling on common laptop and tablet screens
- The language switch, its memory, and analytics: page setup never counts as a switch, and each click counts once, with or without Google Analytics
- The browser language: a Spanish browser opens the page in Spanish without saving it or changing the address, and a visitor's own choice still wins
- The phone menu, including Tab moving into the menu after it opens, and one column on short screens
- The menu when things go wrong: storage blocked, `translations.js` missing, and JavaScript turned off
- The skip link and main landmark: Tab shows the link, Enter moves focus to the main content, and axe-core landmark checks pass in both languages
- The photo gallery with a keyboard: every photo opens with Enter or Space, focus stays in the viewer, and closing returns focus to the photo
- Spanish labels for the photo viewer, speaking roles, and media descriptions
- Text contrast with [axe-core](https://github.com/dequelabs/axe-core), in both languages at desktop and phone widths

Locally they use Microsoft Edge; set `BROWSER_CHANNEL=chrome` to use Google Chrome instead. They block outside requests such as fonts and analytics, so results don't depend on other sites.

When a browser test fails, a screenshot is saved to `test-results/`. On GitHub, it is attached to the failed run as `browser-test-screenshots`.

The page uses solid backgrounds only, so axe-core can check all text. For reference, the color pairs measured in December 2026:

| Text | Background | Contrast |
|---|---|---|
| `--white` | `--black` | 16.8:1 |
| `--text-soft` | `--black` | 12.7:1 |
| `--grey` | `--black` | 7.5:1 |
| `--red` | `--black` | 5.7:1 |
| `--black` | `--red` (Nuevo section and red buttons) | 5.7:1 |

Outside links are not checked on pull requests. Other sites can block automated checks (Forbes and LinkedIn do) or be down for a while, which would fail PRs for reasons unrelated to the change. A separate weekly check is planned in #18.

Before merging visual changes, also preview both languages on desktop, tablet, and a 320px-wide phone, and check the logo's return-to-top action and reduced-motion behavior.

## 🌐 Deployment

### GitHub Pages
The site deploys to `https://beagandica.com` with GitHub Actions (`.github/workflows/static.yml`):

1. Every pull request to `main` runs the checks above. Pull requests never deploy.
2. Every push to `main` runs the tests again. If they pass, the workflow publishes the site to GitHub Pages.
3. If the tests fail, nothing is published.

In **Settings → Pages**, the source must stay set to **GitHub Actions**. If it is set to "Deploy from a branch," GitHub publishes every push without running the tests.

You can also start a deploy by hand from the **Actions** tab ("Run workflow"). The custom domain is `beagandica.com`, set in Pages settings and in `CNAME`.

### Other Hosting Options
- **Netlify**: Drag and drop the project folder
- **Vercel**: Connect your GitHub repository
- **Traditional Hosting**: Upload files via FTP to your web server

## 🤝 Contributing

While this is a personal portfolio website, contributions for bug fixes, improvements, or accessibility enhancements are welcome:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/improvement`)
3. Commit your changes (`git commit -am 'Add some improvement'`)
4. Push to the branch (`git push origin feature/improvement`)
5. Open a Pull Request

## 📞 Contact

**Bea Mendez Gandica**

The best way to reach out is via **LinkedIn**: [Connect with Bea on LinkedIn](https://www.linkedin.com/in/beagandica)

### Other Ways to Connect:
- **Professional Speaking Inquiries**: Through LinkedIn messaging
- **Nuevo Foundation**: Learn more at [nuevofoundation.org](https://nuevofoundation.org)


## 🙏 Acknowledgments

- **Typography**: Google Fonts (Big Shoulders Display & Barlow)
- **Logo**: Nuevo Foundation logo from the official style guide
- **Photography**: Professional photos from various events and sessions
- **Inspiration**: The amazing students and communities that drive this mission

---

*"Si usted tiene, usted tiene que dar." - If you have, you have to give.* - Bea's grandfather, Papito

---

**Built with ❤️ by Bea Mendez Gandica**  
*Rewriting the rules of the world, one student at a time.*