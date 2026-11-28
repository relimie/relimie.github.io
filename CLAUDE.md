# Relimie Website — Project Instructions

> Read this file in full before making any changes.

---

## 1. Project Overview

Relimie is a **mindful drinking companion app** for tracking alcohol consumption, identifying emotional triggers, and habit reflection. This repository hosts the **marketing website** at `https://relimie.com` (GitHub Pages at `relimie.github.io`).

The website is a **static site** built by a Node.js script (`build_html.js`) that reads Markdown source files and generates localized HTML.

**Current App Version**: v2.3.1
**Target Platform**: iOS (Apple App Store, id6759795714) and Android (Google Play, `com.ikaengel.relimie`) — both live

---

## 2. Directory Structure

```
relimie.github.io/
├── assets/
│   ├── css/
│   │   └── style.css              # Main stylesheet (Inter font, Obsidian theme)
│   ├── js/
│   │   ├── script.js              # UI logic: carousel, scroll-spy, privacy banner, sticky CTA
│   │   └── translations.js        # All UI strings (EN/DE/RU) via data-i18n attributes
│   ├── docs/                      # Source of Truth: Markdown for every page
│   │   ├── articles/                    # Article-hub content (SEO): [slug]_[lang].md
│   │   ├── privacy_policy_[lang].md
│   │   ├── terms_of_service_[lang].md
│   │   ├── impressum_[lang].md
│   │   ├── USER_GUIDE_[lang].md
│   │   ├── about_relimie_[lang].md      # Index Section 1: who it's for + baseline
│   │   ├── landing_diary_[lang].md      # Index Section 2: Diary feature
│   │   ├── landing_logging_[lang].md    # Index Section 3: Drinks logging
│   │   ├── landing_analytics_[lang].md  # Index Section 4: Analytics & data export
│   │   ├── cravings_[lang].md           # Index Section 5 + standalone page: Cravings Breaker
│   │   ├── faq_[lang].md
│   │   ├── videos_[lang].md
│   │   ├── whats_new_[lang].md
│   │   ├── privacy_web_[lang].md
│   │   └── support_[lang].md
│   ├── downloads/                 # Downloadable assets (e.g. .xlsx drinking diary templates)
│   └── images/
│       ├── section1/   # Hero screenshots/videos (carousel) — WebP preferred
│       ├── section2/   # Diary carousel
│       ├── section3/   # Logging carousel
│       ├── section4/   # Analytics carousel
│       └── section5/   # Cravings Breaker carousel
├── en/                 # Generated English pages (do not edit directly)
├── de/                 # Generated German pages
├── ru/                 # Generated Russian pages
├── index.html          # Root redirect — detects browser language
├── build_html.js       # Static Site Generator
├── sitemap.xml         # Sitemap index (references sitemap-main.xml + sitemap-legal.xml)
├── sitemap-main.xml    # Content pages sitemap (homepage, guide, faq, cravings, etc.)
├── sitemap-legal.xml   # Legal pages sitemap (privacy, terms, impressum, privacy_web)
├── robots.txt          # Crawler directives + sitemap reference
├── llms.txt            # AI system self-description (GEO / AI search)
├── TODO.md             # Pending tasks (OG image, GSC submission, App Store rating)
├── icon.png            # Circular app icon (576x576, multiple of 48px for Google Search & favicons)
├── favicon.ico         # Circular favicon (48x48)
├── apple-touch-icon.png # Full-bleed square app icon (1024x1024, iOS home screen & og:image)
├── video.md            # Video hosting decision reference (self-host vs YouTube)
└── README.md           # Technical setup notes
```

---

## 3. Critical Rules

### 3.1 Trilingual Consistency & Tone
- **Every content change must be applied to all three languages**: EN, DE, RU.
- **Tone**: Mindful, personal, and supportive. Avoid "AI fluff" or overly academic/clinical phrasing.
- **German**: Informal **"du"** (lowercase) consistently.
- **Russian**: Informal **"ты"** consistently, correct **"ё"** always. Avoid vulgar/slang terms (e.g., use **"бокалом"** instead of **"выпивкой"**).
- **Terminology**:
    - The app is a **"helper"** (DE: *starker Helfer*, RU: *мощный помощник*), not a "tool."
    - The centerpiece UI is the **"Orb"** (EN), **"Sphäre"** (DE), or **"Сфера"** (RU).
- **Highlighting**: Use the **🎁 Gift icon** inside a **blockquote** to highlight high-value free features.
    - Format: `> 🎁 **[Heading]:** [Description]`
- UI strings (buttons, labels, nav) live in `assets/js/translations.js`.

### 3.2 Build Process
- All HTML in `/en/`, `/de/`, `/ru/` is **generated** — never edit those files directly for structural changes.
- After any change to `build_html.js`, `.md` source files, or template logic, run:
  ```powershell
  node build_html.js
  ```
- Content is hard-baked into HTML at build time (no runtime Markdown rendering).
- **Two version constants in `build_html.js`:** `APP_VERSION` is the **semantic app version** shown to users — bump it on an app release. It is interpolated into the schema `softwareVersion`, so that needs no manual edit. The nav badge's pre-JS fallback text is a **literal** (currently "V2.3.1 - Hello Mr. Cork!"), so change it by hand in `getTemplate()` alongside the i18n key. The badge's *visible* label comes from the `navWhatsNew` i18n key in `translations.js` (EN/DE/RU), and the What's-New copy from `whats_new_[lang].md` — update both by hand. `ASSET_VERSION` is the **cache-bust token** appended to the CSS/JS URLs as `?v=` — **bump it on ANY deploy that changes `style.css`, `script.js`, or `translations.js`**, otherwise GitHub Pages' CDN can keep serving stale assets (e.g. an old `translations.js` leaving the old banner/copy showing). It is not user-visible, so it need not match `APP_VERSION` (use a build tag or date).
- **`whats_new_[lang].md` is a cumulative changelog** (newest section on top). Add a new `## Version X.Y.Z` section per release rather than replacing the file. Non-release milestones (e.g. the Android launch) get a plain `## ` heading instead of a version number. Source historical notes from `C:\GitHub\Relimie\metadata\release_notes\` and `C:\GitHub\Relimie_marketing\store\vXYZ\`.
- `marked-gfm-heading-id` generates stable anchor IDs for all headings (critical for ToC links).
- **SEO functions in `build_html.js`**: `getPageTitleFull(page, lang)` generates `<title>`, `getPageDescription(page, lang)` generates `<meta name="description">`, `getHreflangTags(pageName)` generates hreflang links, `getSchemaOrg(lang, pageName, isIndex)` generates JSON-LD schema. Update these functions when adding new pages.
- **Schema details in `getSchemaOrg`**: index emits Organization + WebSite + MobileApplication (with `keywords`/`downloadUrl`); FAQ emits FAQPage (answers are Markdown-stripped for clean text); the `story` page also emits `Article` and the `guide` page `TechArticle` (author = Organization, founder stays anonymous), plus a BreadcrumbList on all other content pages. `og:type` is `article` for the `story` page (else `website`). Titles/descriptions are intentionally platform-agnostic ("app", not "for iPhone") for broader keyword reach.
- **After adding a new page**, update `getPageDescription()` with trilingual descriptions for all three languages. For high-value content pages (guide, faq, cravings pattern), also add a language-aware case to `getPageTitleFull()` with keyword-rich titles per language.
- **`sitemap-main.xml` and `sitemap-legal.xml`** must be updated manually when pages are added or content significantly changes (lastmod dates). The build script does not auto-generate sitemaps.

### 3.3 Design System (Obsidian Aesthetic)
| Token | Value |
|---|---|
| Primary (Teal) | `#2DD4BF` |
| Secondary (Indigo) | `#6366F1` |
| Background | `#0F172A` |
| Glassmorphism | `backdrop-filter: blur(24px)`, `rgba(255,255,255,0.1)` borders |
| Typography | `Inter` (Google Fonts) |

### 3.4 Privacy & Tracking
- **No cookies.** Local Storage only for language preference and privacy banner state.
- **No external analytics** — no Google Analytics, no tracking scripts.
- Embedded YouTube iframes are incompatible with this policy (see `video.md`).

### 3.5 Scope Discipline
- **ONLY touch files relevant to the requested change.**
- **NEVER modify unrelated pages or shared files unless the task explicitly requires it.**

---

## 4. Architecture: Index Page

The index page leads with an **eye-catcher hero + value grid**, followed by **5 detailed scroll sections**. The hero/grid carry the headline messages; the sections provide depth, screenshots, and SEO body copy. Sections 2–5 animate in on scroll.

### Hero (`#home-hero`) — animated Orb
Two-column split layout on desktop (`.hero-text` on the left, `.hero-media` with the animated **Orb** on the right; stacks vertically on mobile `<= 900px`). The page's single `<h1>` lives in `.hero-text`. The Orb is a pure-CSS animation: `assets/images/mindful_orb.webp` (a circular-masked WebP exported from the app's `mindful_orb.png` with the 3% zoom crop that cuts right at the bright teal glow ring, removing the dark outer rim) is wrapped in `.hero-orb` (breathing scale + glow pulse) → `.hero-orb-inner` (slow 50s rotation). Motion is disabled under `prefers-reduced-motion`. The Orb is the LCP element and is `<link rel="preload">`ed in the head (carousel images are all `loading="lazy"`).
- Text via i18n keys: `heroTagline` (the H1), `heroLead` (positioning sentence), `heroTrust` (privacy one-liner), with `storeBadgeHtml` (App Store + Google Play badges side-by-side) directly below the lead text.

### Value grid (`.value-grid`)
A centered flex row of 8 **clickable** cards (icon + heading inline on top row + one-sentence description below) summarizing the key messages (`max-width: 1360px` so desktop displays a symmetrical 4 × 2 grid, separated from `#home-hero` by a subtle radial gradient hairline). Built by `buildHighlightGrid(lang)` in `build_html.js` from `assets/docs/landing_highlights_[lang].md` (each card = a `### Heading` + a one-line paragraph). Each card is an `<a>` that opens a calculator/guide page or scrolls to its detailed section below; targets come from the `HIGHLIGHT_LINKS` array (markdown order → `promille-calculator.html`, `calories-in-alcohol.html`, `#ls-logging`, `#ls-hero`, `#ls-diary`, `#ls-cravings`, `#ls-analytics`, `guide.html#6-challenges` / `#6-вызовы`). Icons come from the `HIGHLIGHT_ICONS` array (inline SVGs, `stroke="currentColor"`, tinted teal), assigned by the same order. To change a card, edit the markdown (all 3 langs); to change an icon/target, edit `HIGHLIGHT_ICONS` / `HIGHLIGHT_LINKS` (keep all three arrays/markdown in the same order). Styled under `.value-grid` / `.value-card` / `.value-icon` in `style.css`.

### Detailed sections
| Section | ID | Layout | Content file |
|---|---|---|---|
| 1 — Baseline | `#ls-hero` | media left, text right | `about_relimie_[lang].md` |
| 2 — Diary | `#ls-diary` | text left, media right (reversed) | `landing_diary_[lang].md` |
| 3 — Logging | `#ls-logging` | media left, text right | `landing_logging_[lang].md` |
| 4 — Analytics | `#ls-analytics` | text left, media right (reversed) | `landing_analytics_[lang].md` |
| 5 — Cravings Breaker | `#ls-cravings` | media left, text right | `cravings_[lang].md` |

Each section's `.ls-media` contains an App Store badge block (`storeBadgeHtml`) **above** the carousel. (Note: `#ls-hero` is now the Baseline deep-dive section — its old `<h1>`/subtitle moved to `#home-hero`; its `## ` markdown heading is the section title.)

### Scroll Animations
- Sections 2–5 use `.reveal-section` class.
- Cards scale from 0.85→1.0 with spring easing `cubic-bezier(0.34, 1.56, 0.64, 1)`.
- Children slide in horizontally (90px) with staggered delays.
- Carousel gets a float animation after reveal (`floatPhone` keyframe, 5s).
- Triggered by `initScrollReveal()` via IntersectionObserver (threshold 0.2).

### Sticky Bottom Bar (`#sticky-cta`)
- Fixed bottom bar present on **all pages** (index and text pages alike). Carries the required **legal links** (Terms, Privacy, Website Privacy, Impressum) so they are reachable from any scroll position, plus a compact pair of App Store + Google Play badges (`.sticky-stores`, 28px/42px) on non-index, non-legal content pages (articles, guide, FAQ, etc.).
- Shown whenever the **footer** (which carries the same links) is out of view; hidden once the footer is reached, to avoid duplicating the links at the very bottom. Same behaviour on every page.
- Logic in `initStickyLegal()` in `script.js` (observes `.glass-footer`). Styled under `.sticky-cta` / `.sticky-stores` in `style.css`.
- Footer has extra bottom padding to prevent overlap on mobile.

### Carousel
- Each section reads all `.webp/.png/.jpg` files from its `assets/images/sectionN/` folder at build time.
- No code change needed to add/swap images — just drop files in the folder and rebuild.
- `startCarousel()` runs independently per `.ls-carousel` container (4-second interval).
- Carousel frames have a teal border + glow to stand out from the dark background.
- **Prefer WebP**: convert PNG with `ffmpeg -y -i input.png -vf "scale=600:-1" -c:v libwebp -quality 85 output.webp`

---

## 5. Architecture: Text Pages

All non-index pages use the same template: a centered `.glass-card.page-card` wrapping a `.markdown-body` article.

Pages are registered in `build_html.js`:
- `pagesText` array — list of page keys
- `fileMap` — maps page key → MD filename prefix
- `getPageTitle()` — maps page key → HTML `<title>` suffix

**Navigation placement** (left→right): the teal `nav-whatsnew` link (currently "V2.3.1 - Hello Mr. Cork!"; label from the `navWhatsNew` i18n key, with a hardcoded English fallback in `getTemplate()`), Community (dropdown), Guide (dropdown), Articles (dropdown), Cooperation (standalone link, last). Below **1150px** the nav collapses into the hamburger menu (its own `@media (max-width: 1150px)` block in `style.css`, mirrored by the resize check in `initHamburger()`), above the 900px layout breakpoint, because the badge plus four links and the language switcher don't fit narrower. Re-check this if the badge text gets longer.
- Community dropdown: Release News, Founder Story
- Guide dropdown: User Guide, Video Guides, FAQ, Support (Support also keeps its direct link in the footer)
- Articles dropdown: Promille Calculator, Calorie Calculator, All Articles

**`cravings_[lang].md` serves double duty**: it is both Section 5 on the index page AND the standalone `cravings.html` text page.

### 5.1 Article Hub (SEO content layer)
An informational article hub drives top-of-funnel search discovery (each article targets long-tail queries and is a new entry point). It reuses the standard `.page-card` text-page template — flat URLs at `/[lang]/[slug].html`, same level as other pages.

- **Registry**: the `articles` array + `hubMeta` object near the top of `build_html.js`. Each article entry holds `slug`, `published`, `modified`, and per-language `title`/`description`, plus the optional `faq` flag (below).
- **Content**: `assets/docs/articles/[slug]_[lang].md` for EN/DE/RU. Article markdown starts with a single `# H1`. Follow the tone rules (§3.1) and use internal links (`guide.html`, `index.html#ls-analytics`, `cravings.html`, `articles.html`) plus the 🎁 gift blockquote for free features.
- **Hub page**: `articles.html` per language, generated by `buildArticleHub(lang)` (intro from `hubMeta.intro` + an auto-generated linked list of all articles). Reachable from the main nav ("Articles" / "Ratgeber" / "Статьи", i18n key `articles`).
- **SEO wiring**: `getPageTitleFull`/`getPageDescription` resolve articles + hub from the registry; `getSchemaOrg` emits `BlogPosting` + 3-level breadcrumb for articles and `Blog` + breadcrumb for the hub; `og:type` is `article` for article pages. Every article page also gets a compact end-of-article download strip (`.article-cta` via `buildArticleCta(lang)`, 40px/60px store badges) inside `.page-card`.
- **`faq: true` (optional registry flag)**: also emits `FAQPage` schema for that article, parsed by `parseArticleFaq()` from the article's **last `## ` section**. The convention there is `**Question?**` on one line with the answer on the following line(s), pairs separated by blank lines — the same shape the existing articles already use. Keep the question count identical across EN/DE/RU. Both this parser and the `faq` page branch share the `stripMd()` helper that flattens Markdown to the plain text schema.org expects.
- **`[[BAC_CALCULATOR]]` token**: article markdown may contain this token on its own line; the article write loop replaces the whole wrapping `<p>` with `buildBacCalculator(lang)` — the interactive blood-alcohol calculator (currently used by `promille-calculator`). Static labels are baked per language in `BAC_CALC_STRINGS` (so `translations.js` needs no entry); the few runtime strings ride along as `data-*` attributes. The maths lives in `initBacCalculator()` in `script.js` and is a **direct port of the app's `services/bac.ts`** (`c = A / (m × r)`, `r` = 0.7/0.6/0.65, 0.15 ‰/h, durations rounded **up** to 5 min, deliberately no absorption correction). **Keep the two in sync** — a visitor comparing the page against the app must see identical numbers. `llms-full.txt` substitutes a prose description for the token.
- **`[[CALORIE_CALCULATOR]]` token**: same build-time widget pattern as `[[BAC_CALCULATOR]]`, rendered by `buildCalorieCalculator(lang)` (`CAL_CALC_DRINKS` + `CAL_CALC_STRINGS`) and driven by `initCalorieCalculator()` in `script.js` (currently used by `calories-in-alcohol`). Drink parameters (`kcal100`, `abv`, defaults, presets) ride on each `<option>` as `data-*` attributes; supports `ml` and US `fl oz` toggle, amount slider, quick presets, per-100 ml / per-fl-oz density, and pure alcohol in grams. `llms-full.txt` substitutes a prose description for the token.
- **To add an article**: (1) create `assets/docs/articles/[slug]_[lang].md` (all 3 langs), (2) add an entry to the `articles` array, (3) add its 3 URLs + the hub lastmod to `sitemap-main.xml`, (4) add the article to the `## Articles` section of `llms.txt` (the static AI index — articles are deliberate AI/search entry points; `llms-full.txt` picks them up automatically from the `articles` array at build time), (5) `node build_html.js`.

**Current articles**: `drinking-diary` (template + `.xlsx` downloads + `faq: true`), `craving-journal` (triggers, consequences & if-then plans + `faq: true`), `sober-after-vacation` (`faq: true`), `promille-calculator` (blood alcohol / Widmark, DACH-focused, carries the live calculator + `faq: true`), `am-i-drinking-too-much`, `calories-in-alcohol` (carries the live calorie calculator + `faq: true`).

---

## 6. Common Tasks

### Update Page Content
1. Edit the `.md` file(s) in `assets/docs/` for all three languages.
2. Run `node build_html.js`.

### Add a New Index Section
1. Create `assets/docs/newpage_[lang].md` for EN/DE/RU.
2. Create `assets/images/sectionN/` folder.
3. Add `sN: readMd('newpage_${lang}.md')` to `indexContent` in `build_html.js`.
4. Add the `<section>` block to the `isIndex` template in `getTemplate()`.
5. Optionally add a value-grid card pointing to it (edit `landing_highlights_[lang].md` + `HIGHLIGHT_LINKS`/`HIGHLIGHT_ICONS`).
6. Run `node build_html.js`.

### Add a New Text Page
1. Create `assets/docs/pagename_[lang].md` for EN/DE/RU.
2. Add to `pagesText`, `fileMap`, `getPageTitle` in `build_html.js`.
3. Add nav link in `getTemplate()`.
4. Add translation key to `translations.js` if the nav label needs it.
5. Run `node build_html.js`.

### Sync Legal Documents
Source of truth for privacy/terms/impressum is `C:\GitHub\Relimie\docs\`.
1. Copy updated MD files into `assets/docs/`.
2. Run `node build_html.js`.
3. Commit and push.

### Add Screenshots/Videos to a Section
Drop `.webp`/`.png`/`.jpg` files into the correct `assets/images/sectionN/` folder and run the preparation script:
```powershell
python scripts/prepare_images.py
node build_html.js
```
The script will:
1. Rename original images to `screen<N>-org.webp`.
2. Create `screen<N>.webp` with a background layer (filled from `background.*`) and 10% padding.
3. Remove redundant source files.

For video: self-host short `.mp4` clips (+ `.webm` fallback) in the same folder. See `video.md` for details and ffmpeg commands. Update `buildCarousel()` in `build_html.js` to detect video extensions.

### Update the Privacy Banner
Edit `privacyNotice` and `privacyAccept` in `translations.js`. Logic is in `initPrivacyBanner()` in `script.js`.

---

## 7. Important Notes

- **App Links**: both stores are live. The listing URLs and the two official badge images (Apple SVG, Google Play PNG — English on all three languages) are the `IOS_URL` / `ANDROID_URL` / `IOS_BADGE` / `GP_BADGE` constants at the top of `build_html.js`; the badge anchors are built once as `iosBadgeHtml` / `androidBadgeHtml` and reused by the hero and `storeBadgeHtml`. Google's badge PNG (646x250) carries a transparent 41px margin on every side, so only 168/250 of its height is artwork: `.store-badge.google` is rendered **1.488x** taller than Apple's edge-to-edge badge (83px vs 56px) so the two read the same size, and negative margins (16.4% of the height per side) cancel the surplus so both occupy the same layout box. Scale-downs follow the same ratio at the 900px and 480px breakpoints.
- **Keep this file current**: Update `CLAUDE.md` after every new feature or structural change.
- **Legal compliance**: Impressum and Privacy Policy must always be accessible across all three languages.
- **Commit prefixes**: `feat:`, `fix:`, `docs:`, `chore:`.
