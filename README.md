# Bea Mendez Gandica - Personal Portfolio Website

![Website Preview](assets/images/bea-prof-1.png)

A bilingual personal website for **Bea Mendez Gandica**, Senior Program Manager at Microsoft and Founder & CEO of Nuevo Foundation. The central message, "I build platforms that widen access," connects her cloud platform work, open learning resources, and leadership approach.

## 🌟 About

This website tells the story of Bea Mendez Gandica, a Venezuelan-American technology leader who has dedicated her career to breaking barriers and creating opportunities for underrepresented communities in STEM. Born in San Cristóbal, Venezuela, and now making history in the United States, this portfolio showcases her journey from immigrant to industry leader.

### Key Highlights
- **23,737+ students** taught, using the student count on Nuevo Foundation's homepage
- **41 workshop countries and territories** (35 countries + 6 territories), using the detailed 4/13/2026 global reach post
- **86 countries + 6 territories reached** through workshops and website visits combined, not a workshop attendance count
- **First Venezuelan-American** to have a statue in the United States (Smithsonian AAAS IF/THEN Collection)
- **10+ years** at Microsoft as a Program Manager
- **Founder & CEO** of Nuevo Foundation (2018-present)
- **International speaker** and STEM advocate, including GitHub Universe 2026 (Featured Speaker: I made my Octolamp think with GitHub Copilot CLI hooks and How to turn your team's repeated workflows into GitHub Copilot CLI skills)

## 🚀 Features

### ✨ Modern Design
- **Responsive Layout**: Optimized for all device sizes (mobile, tablet, desktop)
- **Professional UI/UX**: Clean, modern design with smooth animations
- **Accessibility**: Semantic HTML and ARIA labels for screen readers
- **Performance Optimized**: Fast loading with optimized images and assets

### 🎯 Content Sections
- **Hero Section**: Introduction with call-to-action buttons
- **About**: Personal story, cross-cultural background, and three leadership lessons
- **Expertise**: Technical skills and areas of focus
- **Achievements**: Awards, recognitions, and milestones
- **Nuevo Foundation**: Details about her nonprofit organization
- **Speaking**: Information about talks and presentations
- **Media Coverage**: Press mentions and features
- **Gallery**: Professional photos and event images
- **Connect**: Contact information and social links

### 🛠️ Technical Features
- **Smooth Scrolling**: Enhanced navigation experience
- **Mobile Menu**: Responsive hamburger navigation. With JavaScript off, the links show as a simple list instead.
- **Keyboard Friendly**: A "Skip to main content" link appears on the first Tab and jumps past the menu
- **Fails Safely**: If the browser blocks storage or `translations.js` doesn't load, the menu still works and the English page stays
- **Scroll Animations**: Elements fade in as you scroll
- **Social Sharing**: Open Graph and Twitter Card meta tags
- **SEO Optimized**: Proper meta descriptions and structured content
- **Bilingual Content**: English and Spanish text, accessible labels, and metadata
- **Lightweight Photos**: Resized WebP images, lazy-loaded below the hero

## 💻 Technology Stack

### Frontend
- **HTML5**: Semantic markup with accessibility features
- **CSS3**: Custom properties, Flexbox, Grid, and animations
- **Vanilla JavaScript**: No frameworks - pure, lightweight JS
- **Google Fonts**: Inter and Playfair Display typography

### Design System
- **Color Palette**: Professional blue (#0a2540) and gold (#f59e0b) scheme
- **Typography**: Modern font pairing for readability and elegance
- **Responsive Breakpoints**: Mobile-first approach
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
│       └── NuviGif_Party.gif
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
    --primary: #0a2540;        /* Main brand color */
    --secondary: #f59e0b;      /* Accent color */
    --dark: #0a2540;          /* Text color */
    --light: #f8fafc;         /* Background color */
    --white: #ffffff;         /* Pure white */
    --gold-text: #92400e;     /* Gold-family text on light backgrounds */
    --blue-text: #1d4ed8;     /* Small blue text on light backgrounds */
    --gray-dark: #475569;     /* Gray text on the light-blue hero */
}
```

Bright gold (`--secondary`) and light blue (`--blue-accent`) are too light for small text on light backgrounds. Use them for borders, icons, and buttons, and use the `-text` shades above for words. Normal text needs at least 4.5:1 contrast. The browser tests check this where they can.

### Content
- **Text Content**: Keep the English HTML fallback in `index.html` and both dictionaries in `translations.js` in sync. New `data-i18n`, `data-i18n-alt`, and `data-i18n-aria` keys need entries in both languages.
- **Images**: Keep originals in `assets/images/`. The page uses WebP copies with EXIF orientation applied, a maximum edge of 1600 pixels (960 for the hero), quality 82, and encoding method 6. Update `width` and `height` in HTML when replacing a photo. Gallery and mascot images use lazy loading; the hero does not. Social previews retain the original PNG at an absolute URL.
- **Social Links**: Update the connect section with your preferred contact methods
- **Travel Guides**: The Explore Guides button points to `https://beagandica.github.io/beaglobaltraveler/`.
- **Impact Figures**: Confirm dates and definitions with Nuevo Foundation before changing counts. The site distinguishes countries reached from countries and territories where workshops were taught.

### Impact sources and definitions

| Figure | Source and meaning |
|---|---|
| 23,737+ students | `https://www.nuevofoundation.org/`, the published student count. Keep the About and Nuevo counters in sync. |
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
- **Navigation**: Collapses at 1100px to keep English and Spanish controls in view
- **Mobile**: < 768px
- **Stacked hero**: Up to 992px
- **Desktop hero**: Above 992px

Page photos use optimized WebP copies; full-resolution originals remain available in the repository.

## Local checks

GitHub Actions runs the same checks on every pull request and before every deploy. To run them yourself, install Node.js 24 or newer and run these from the repository folder:

```powershell
npm run check                     # JavaScript syntax
node --test tests\site.test.js    # content, translation, asset, and deploy-rule tests (no install needed)
npm ci                            # one time: installs the browser test tools
npm run test:browser              # browser tests
```

**Site tests** (`tests/site.test.js`) check translation coverage and English fallback consistency, local assets and anchor targets, the travel guide destination, sharing metadata, a combined page-photo budget below 1 MB, and the deploy rules in the workflow.

**Browser tests** (`tests/browser.test.js`) open the site in a real browser. They check:

- English and Spanish load without errors or sideways scrolling at desktop and 320px phone widths
- The language switch, its memory, and analytics: page setup never counts as a switch, and each click counts once, with or without Google Analytics
- The phone menu
- The menu when things go wrong: storage blocked, `translations.js` missing, and JavaScript turned off
- The skip link and main landmark: Tab shows the link, Enter moves focus to the main content, and axe-core landmark checks pass in both languages
- The photo gallery with a keyboard: every photo opens with Enter or Space, focus stays in the viewer, and closing returns focus to the photo
- Spanish labels for the photo viewer, speaking roles, and media descriptions
- Text contrast with [axe-core](https://github.com/dequelabs/axe-core), in both languages at desktop and phone widths

Locally they use Microsoft Edge; set `BROWSER_CHANNEL=chrome` to use Google Chrome instead. They block outside requests such as fonts and analytics, so results don't depend on other sites.

When a browser test fails, a screenshot is saved to `test-results/`. On GitHub, it is attached to the failed run as `browser-test-screenshots`.

axe-core can't measure text on gradients or under decorative layers (the hero, AI tool labels, the AI stat banner, and buttons). These were checked by hand against their lightest background in December 2026:

| Text | Color | Lowest contrast |
|---|---|---|
| Hero quote | `--gold-text` | 6.2:1 |
| Hero subtitle and scroll hint | `--gray-dark` | 6.6:1 |
| AI tool labels | `--blue-text` | 5.4:1 |
| "12+" stat (large text) | `--accent` | 4.2:1 |
| Gold buttons | `--dark` on gold | 7.2:1 |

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

- **Typography**: Google Fonts (Inter & Playfair Display)
- **Icons**: Custom SVG icons and emoji
- **Photography**: Professional photos from various events and sessions
- **Inspiration**: The amazing students and communities that drive this mission

---

*"Si usted tiene, usted tiene que dar." - If you have, you have to give.* - Bea's grandfather, Papito

---

**Built with ❤️ by Bea Mendez Gandica**  
*Rewriting the rules of the world, one student at a time.*