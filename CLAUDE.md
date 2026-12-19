# Your Pricing Pro — yourpricing.pro

A small static site: the one-page home page plus a 404 page, two legal pages and a booking page. No frameworks, no build step: edit the files and push.

This file is the repo's only documentation. All work here is done by Claude Code, so it is written as instructions for that: the structure, the conventions, the release steps and what to check. `README.md` is a short stub for the GitHub repository page that points here.

## Ground rules

- **Don't change how the site looks, feels or behaves** unless the task asks for exactly that. A cleanup or refactor must leave every page pixel-identical, at every width, in light and dark mode.
- **Keep it plain**: hand-written HTML, CSS and JavaScript, no frameworks, no build step, no npm dependencies in the repo. `main.js` stays a classic script in an IIFE, not a module, so `index.html` still works when opened straight from disk.
- **Follow the conventions below** (class names, `is-` states, `data-` hooks, theme variables, range media queries, `px` units, semantic markup, image names). Match the surrounding code's style and comment density; tabs and LF line endings (`.editorconfig`).
- **Keep this file in step with the code.** When a change affects anything described here (files, conventions, building blocks, behaviour hooks, release steps), update it in the same commit. Keep the table of contents at the top of `style.css` and `main.js` current.

## Git

- GitHub Pages serves the `master` branch root. Work on `dev`, then open a PR `dev → master`; merging it deploys the site. Never commit or push to `master` directly, and never force-push.
- One logical change per commit, with a short imperative subject ("Rename images and licences, …") and a body when the reason isn't obvious.
- **Never name consulting clients** (the companies in the client-logo section) in commit messages or PR text. Say "client logos", not the company names.
- Commit, push and open PRs only when asked.
- `src/` (design sources and originals) and `.claude/` are local only and git-ignored; never add them.

## Files

```
index.html        the page
404.html          "page not found" in the About layout with its own photo, served by GitHub Pages for any missing URL (paths start from its <base>)
impressum/, privacy/   legal pages, each an index.html served at /impressum/ and /privacy/ (noindex, not in the sitemap; paths start from their <base>)
quick-call/       booking page with the Cal.com calendar, built like the legal pages; linked from nowhere (see "Booking page")
css/style.css     all styles (fonts and theme variables at the top)
js/main.js        all behaviour (no dependencies)
fonts/            Rethink Sans, self-hosted (variable woff2, Latin and Latin Extended subsets)
images/           photos, favicons, link-preview image (og.jpg), diagram, client logos
licenses/         licences of the Rethink Sans font and the Tabler icons
llms.txt, index.html.md   plain-text and Markdown versions of the page for LLMs
robots.txt, sitemap.xml, site.webmanifest, CNAME
.editorconfig, .gitattributes   formatting rules: tabs, LF line endings, final newline
CLAUDE.md         this file: all documentation
README.md         stub for the GitHub repository page, pointing here
src/              local only (git-ignored): design sources, original photos, the full Tabler icon set, original client logos
```

## Releasing

- **Asset versions.** Browsers and Cloudflare cache `style.css` and `main.js` for up to 4 hours. When a release changes either file, bump the `?v=` date on its links in every `.html` page (e.g. `css/style.css?v=2026-10-27`), so visitors fetch the new file along with the new page. For a second release on the same day, add a letter (`?v=2026-10-27b`).
- **Sitemap.** When a release changes the page's content, set `<lastmod>` in `sitemap.xml` to the release date. Google and Bing only trust `lastmod` if it changes when the content does.
- **Images.** A minor update to an image keeps its file name. Only a complete replacement, or a rename Pavel asks for, gets a new name (see "Images").

### Cloudflare settings (dashboard, not in this repo)

- **Cache rule** (Caching → Cache Rules): when the query string contains `v=`, or the URI path starts with `/fonts/`, set Edge TTL and Browser TTL to 1 year. Versioned CSS/JS and the fonts never change under the same URL. When the URI path starts with `/images/`, use 30 days; image names aren't versioned, so after a minor update some visitors see the old image for up to 30 days.
- **Response header rule** (Rules → Transform Rules → Modify Response Header): when the URI path equals `/index.html.md`, set `Link` to `<https://yourpricing.pro/>; rel="canonical"`, so search engines treat the Markdown copy as a duplicate of the page instead of indexing it on its own (LLM crawlers can still read it).
- **Response header rule** (same place): when the URI path is in `/404.html`, `/impressum/`, `/impressum/index.html`, `/privacy/`, `/privacy/index.html`, `/quick-call/` or `/quick-call/index.html`, set `X-Robots-Tag` to `noindex`. A backup for the pages' own `noindex` meta tag. Don't block these pages in `robots.txt` instead: a crawler that can't fetch a page never sees its `noindex`, and may list the bare URL anyway.
- **Email Address Obfuscation** (Security → Settings, formerly Scrape Shield) stays off. It rewrites every `mailto:` link to a `/cdn-cgi/l/email-protection` URL that crawlers report as a 404, shows "[email protected]" to anyone without JavaScript (LLM crawlers, the Impressum's readers) and adds a Cloudflare script to the pages. It hides nothing anyway: the address is in plain text in the JSON-LD, `llms.txt` and `index.html.md`.

## Copies to keep in sync

There is no template or build step, so some things exist in several files. Change every copy in the same commit.

- **Content.** The services, facts and contact details appear in four places: the page itself, the JSON-LD block in `<head>` (structured data for Google and Bing: who Pavel is, the business, the services), `index.html.md` and `llms.txt`.
- **Menu and footer** are copied into every `.html` page: `index.html`, `404.html`, `impressum/index.html`, `privacy/index.html`, `quick-call/index.html`, and any page added later, which gets the same menu and footer. The footer markup is identical in all of them (see "Footer"). The menu bar is 75px tall on every page, at every width and in every state (at the top of the page, sticky, light, dark): its height comes from the brand link's padding and line height alone (the logo inside it is kept from stretching it, see "Logo"), so don't give the bar or the sticky bar padding of their own. On `index.html` the menu has no Home link (the logo leads to the top of the page); every other page lists Home first. The menu bar on every page but `index.html` has one extra class, `site-nav--shadow`: with no hero photo under it, the bar casts its shadow from the top of the page on desktop in light mode, as it does on the home page once it sticks.
- **Links** are the same on every page: relative, written from the site's root. The legal and booking pages sit one folder down, so a `<base href="../">` points them back at the root, and each has a `<link rel="canonical">` to its address with the trailing slash. Because GitHub Pages serves `404.html` at any depth, its links start from a `<base href="/">`, which a small inline script points at the file's own folder when the page is opened by name (a local server in a subfolder). `404.html` must stay at the root under that name, or GitHub Pages won't use it.

## Styling conventions

- **Theme values** (colours, the font, card shadow, gutter) are CSS variables in `:root` at the top of `style.css`. Change the accent colour there, for example. A colour used in more than one place gets a variable too, even when it is the same in both themes.
- **Font**: Rethink Sans for all text, headings included (`--font`). It is a variable font, self-hosted in `fonts/` as one woff2 per subset that holds every weight from 400 to 800, so any weight in that range works; nothing heavier exists, so don't write 900. Pages preload the Latin subset. Its ligatures draw a digit in brackets, like "(1)", as a circled digit, so the legal pages turn them off (`.legal`) to keep "Art. 6(1)(b)" readable. Sizes, weights and line heights are written out in each rule.
- **Dark mode** follows the visitor's device setting (`prefers-color-scheme`); there is no switch on the page. The dark values override the same variables in the `@media (prefers-color-scheme: dark)` block right below `:root`, so components only use the variables (`--ink`, `--on-accent`, `--bg-card`, …) instead of hard-coded `#000`/`#fff`. The few fixed colours are the same in both themes on purpose: white text on the hero photos, the black menu bar on phones and the light footer text. Text and line icons on orange (buttons, the icon circles of the stats and interests, the roadmap's numbers and dots, the contact band) all take `--on-accent`: white in the light theme, a deliberate choice although white on orange is only 2.6:1 (the design system records it as an exception), and near-black in the dark one. A few image-specific tweaks sit next to their components: on desktop the hero photo is narrower and starts below the nav, so the light title sits on the grey page instead of the light wall in the photo, and the About and 404 photos are dimmed slightly. `images/pricing-cycle.svg` and the client logos carry their own dark colours in a `<style>` block, and the booking calendar gets its dark colours from its embed snippet (see "Booking page"). Every dark text colour pair passes WCAG AA (4.5:1). A `darkreader-lock` meta tag stops the Dark Reader extension darkening the page a second time.
- **Class names** describe what a thing is: `block`, `block_part`, `block--variant` (e.g. `service-card`, `service-card_icon`, `btn--primary`).
- **State classes** set by JavaScript start with `is-` (`is-sticky`, `is-visible`, `is-leaving`, `is-open`, `is-animating`, `is-dragging`, `is-active`, `is-revealed`, `is-lifted`).
- **JavaScript hooks** are `data-` attributes, so restyling never breaks behaviour.
- **Breakpoints**: sm 576px, md 768px, lg 992px, xl 1200px (listed at the top of `style.css`). Media queries use the range syntax: `(width >= 768px)` from md, `(width < 768px)` below md. `main.js` uses the same syntax in `matchMedia()`.
- **Design system values**: colours, the card shadow (`0 4px 16px` at 15%, 30% in dark mode), the 6px corners of buttons and fields, the 12px corners of cards and the contact dialog (`radius-md`), the focus ring and the spacing follow the YourPricing.Pro design system. Spacing is on its 4px grid: sections are padded 96px, 64px from 768 to 991px and 48px on phones; cards 24px, 16px on phones; the gaps between blocks are multiples of 4px too, so a new margin or padding should be one (the few exceptions keep the 75px menu bar and the footer at their heights, and the 1px under card titles). `--shadow-card` is the only shadow: cards, the contact dialog, the sticky menu bar and the photos use it, and buttons take it on hover. Stat numbers are 32px at weight 800 and body text runs at about 28px line height (1.65); card titles (20px) and stat labels (16px, weight 600) keep the site's own sizes. The roadmap's bars are pills (`radius-pill`). The headings (44px section titles, the 61px hero title at weight 800) and the orange eyebrow labels (14px bold, 3px tracking) keep the site's own style, bolder than the system's `title`, `display` and `label`. Body text is #6f6f6f, its lightest grey that still passes 4.5:1 on white and on the grey bands. Keyboard focus shows a 3px ring in `--ink` (2px away); on the dark menu bar and footer it takes their light text colour, and on the orange band `--focus-on-accent`.
- **Background patterns** come from the design system's backgrounds, redrawn in CSS on a section's `::before`, behind the content: `section--dots` (Price point, a faint dot grid in the top right corner) on the How section; `section--ledger` (Ledger, faint graph paper in the same corner, fading out the same way) on the What section; Measure, a ruler along the bottom edge of the stats band (see "Stat (counter)"); and, in the same top right corner, `section--sections` (Section signs, rows of § marks) on the legal pages, `section--gallery` (Gallery view, the tiles of a video call) on the booking page and `section--trail` (Dead end, a dashed path that loops back and stops at a cross) on the 404 page. All of them but the last leave out the design system's orange detail (the dot, the ledger's trend line, the ruler's marker, the one orange sign, the speaker's frame), which looked out of place; the 404 page keeps its orange cross, the page's one joke, softened by the corner's fade. The three page patterns are a step lighter than the home page's. Their colours are the `--pattern-*` variables; the last three are small SVG images in those variables, with their light and dark colours written inside, and the § is an outline of the font's own sign (Rethink Sans at weight 500), drawn once in its SVG and repeated with `<use>`, since a background image can't use the page's fonts. The design system's rules hold, with two exceptions: one pattern per section (its rule is one per layout; the home page has three, on the stats band and the What and How sections, none of them next to each other), and never on a section with a photo, except the 404 page, whose path stays in the corner above the text, behind the photo where they meet. Keep them faint. Add one to another section only with care, and check it at every width in both themes.
- **Units**: spacing and sizes are in `px`. Don't switch to `rem`: it would change how the page responds to a visitor's browser font-size setting. Only `.icon` uses `em`, so icons size with their text.
- **Browser support**: current Chrome, Edge, Safari and Firefox. The floor is set by `color-mix()` (Chrome 111, Firefox 113), range media queries (Safari 16.4) and `:has()` (Firefox 121; it locks the page scroll behind the open contact dialog). Don't use CSS nesting yet: it would raise Safari to 17.2.
- **Rules that look unused but aren't**: some `position`/`z-index`/`overflow` rules (`.stats`, `.about`, `.site-footer`) and the slider's `translate3d(0, 0, 0)`/`backface-visibility` change how the browser paints and anti-aliases those blocks, even though they don't move anything. Removing them, or swapping the slider's for `will-change`, shifts pixels. Each has a comment saying so; leave them. Before removing any CSS that looks unused, compare screenshots before and after.
- **Comments**: both `style.css` and `main.js` open with a numbered table of contents; keep it in step with the sections. Each rule or function gets a short comment when its purpose isn't obvious from its name.

## Markup conventions

- **Semantic elements**: repeated items are lists (`<ul>`/`<li>`: services and the How section's cards, stats, interests, client logos), name/value pairs are a `<dl>` (the About details), the contact form is a `<dialog>`.
- **Images**: every `<img>` has `width` and `height` (the file's pixel size, so the browser reserves the space) and `decoding="async"`. Only the client logos have `loading="lazy"`: a jump to Contact must not show the CTA photo or the diagram late.
- **Links**: no `www.` in any URL (`https://linkedin.com/in/pavstor/`). Email links are plain `mailto:info@yourpricing.pro` with a prefilled subject.
- **IDs** are only for menu anchors (`…-section`, which are also shared links, so don't rename them), form labels and `aria-controls`/`aria-labelledby` targets. Styling uses classes, behaviour uses `data-` attributes.
- **One `<h1>` per page.** On the home page the first hero slide's title is the `<h1>`; other slides use `<p class="slide_title">`, which looks the same.

## Building blocks

### Section

```html
<section class="section" id="my-section">            <!-- add section--alt for the grey background -->
	<div class="container">
		<div class="section-text reveal">
			<span class="eyebrow">Label</span>
			<h2>Section title</h2>
			<p>Intro text…</p>
		</div>
		<!-- section content -->
	</div>
</section>
```

**Even padding**: every section has the same space above its first block as below its last one. The last block in a section's container, and its own last child, get no bottom margin (one rule in `style.css` does that), and rows of repeated items (stats, service cards, interests) are spaced with a grid's `row-gap`, not a margin on each item, so the last row adds nothing either. Space a new block or list the same way. The open menu on phones follows the same rule: as much space under the last link as above the brand.

Link it from the menu by adding an `<li>` to `.site-nav_list` with `href="#my-section"` (on every page, see "Copies to keep in sync"). Menu links scroll smoothly to the section and stop just below the sticky navbar.

On a page without a hero photo (the legal and booking pages, and `404.html`), the first section also gets `section--page-top`: it keeps the same gap below the menu bar and above the footer as a section's padding (96px, 64px on tablets, 48px on phones). From 992px the bar lies over the top of the page, so the rule adds the bar's 75px height; if the menu bar's height changes, change that number too (it also appears in the dark hero photo's height and the 404 layout). `404.html` uses it only below 992px: from there its photo and text are centred in the window instead.

### Service card

In the What section the cards are a carousel (see "Carousel" below); in the How section a grid. Add another card inside `.services` (the grid places 1 / 2 / 4 per row automatically and, from 768px, makes every card as tall as the tallest one). Its icon is an orange line icon in the top-left corner, its lines aligned with the title. Cards don't react to hover. The cards are a gutter (24px) apart, and the wide card sits the same distance below the grid:

```html
<li class="service-card">
	<div class="service-card_icon"><svg class="icon" …></svg></div>
	<h3>Title</h3>
	<p>Description.</p>
</li>
```

### Stat (counter)

Add inside the `.stats_grid` list. The number counts up from 0 to `data-count`. The final value also sits in a `.visually-hidden` span, so screen readers and search engines get the real number rather than the 0 the animation starts from:

```html
<li class="stat reveal">
	<div class="stat_icon"><svg class="icon" …></svg></div>
	<div class="stat_text">
		<strong class="stat_number"><span data-count="42" aria-hidden="true">0</span><span class="visually-hidden">42</span></strong>
		<span class="stat_label">Label</span>
	</div>
</li>
```

A number with text around it, like `$200M+`, keeps that text outside the counting span, in a wrapper hidden from screen readers. Text that should only appear once the count has finished (the `+`, so it never reads "$34M+") goes in a `hidden` span with `data-count-done`: `<span aria-hidden="true">$<span data-count="200">0</span>M<span data-count-done hidden>+</span></span><span class="visually-hidden">$200M+</span>`.

Along the band's bottom edge runs a ruler, the design system's Measure background without its orange marker, drawn in CSS on `.stats::before`: ticks every 8px (6px tall, `--pattern-ledger-fine`), 40px (12px) and 160px (20px, both `--pattern-ledger`), with no baseline, fading in over the left 60%. It is the same at every width and needs no markup.

### Client logo

Add an `<li>` inside `.clients`. Logos are made from the companies' official files (sources and brand rules in `src/clients/SOURCES.md`), cropped to the artwork in `images/clients/`. Each logo is one SVG that carries its own dark colours in a `<style>` block, like `pricing-cycle.svg`. Use only plain paths and gradients, with no embedded images, masks or patterns: a logo built that way once showed a black square in place of its symbol. If an official file has them, redraw that part:

```html
<li class="client client--acme reveal">
	<a class="client_link" href="https://acme.com/" target="_blank" rel="noopener"><img src="images/clients/acme.svg" alt="Acme" width="120" height="40" loading="lazy" decoding="async"></a>
</li>
```

Each logo links to the company's home page (no `www.`) in a new tab, so the page stays open; the `alt` text is the link's name. On hover the logo grows slightly rather than changing colour, since brand guides forbid recolouring.

Then give `.client--acme` in `style.css` a width (`--w`, for phones and from md, chosen so it looks as heavy as the others rather than as wide) and its float timing (`--float-y`, `--float-x`, `--float-delay`). The spots in the cloud belong to positions, not logos: `.client:nth-child(n)` sets each spot's place on the 12-column grid from md (`grid-area`) and its nudge (`--x`, `--y`), so another logo also needs another spot. `data-shuffle` on the list puts the logos in a random order on every load, and each one drifts gently unless the visitor has turned on "reduce motion".

### Hero slide

Copy the second `.slide` inside `.hero-slider` (its title is a `<p class="slide_title">`: the first slide holds the page's only `<h1>`). The slider loops, autoplays every 5s, pauses on hover, can be swiped on touch screens. It has no dots or arrows. For the seamless loop `main.js` adds copies of the slides on both sides; it hides them from screen readers and the Tab key and turns their `<h1>` into a `<p>`, so edit only the slides in `index.html`.

Below 992px the photo fills the full width, and `style.css` shifts it so the person stands in the middle of the slide. The rule assumes he stands at 58% of the photo's width and that the photos are 2600×1985, as both hero photos are now. A new photo with the person elsewhere, or with other proportions, needs those numbers changed (the `0.08` is 0.58 − 0.5). From 992px in light mode the photo sits 30px right of centre, so the person stands in the middle of the grey beside the chevron; the strip this leaves at its left edge stays hidden under the slanted panels.

### Footer

Every page has the same footer, on one line at every width: the copyright on the left, the legal links on the right. Before the copyright sits the Lapel icon from the design system (the shirt V with the tie cut out, in one colour: the footer text's), 31px tall, about 11px clear of the bar's top and bottom; its uneven negative margins keep the bar 52.75px tall and the icon in its middle. Below 576px it's hidden, so the line still fits. Its `viewBox` is cropped to the artwork, so the height is the icon's own. Below 375px the text shrinks a little (to 13px at 325px wide and below) so the line still fits.

```html
<footer class="site-footer">
	<div class="container site-footer_inner">
		<p><svg class="site-footer_icon" viewBox="61.6 74.8 388.8 381.6" aria-hidden="true"><path d="…" /></svg>&copy; <span data-year>2026</span> Pavel Storozhuk</p>
		<nav aria-label="Legal">
			<ul class="site-footer_links">
				<li><a href="impressum/">Impressum</a></li>
				<li><a href="privacy/">Privacy</a></li>
			</ul>
		</nav>
	</div>
	<button class="site-footer_top" type="button" data-to-top aria-label="Back to top"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6 -6l6 6" /></svg></button>
</footer>
```

The button at the end is the back-to-top control: a small notch, a third of a circle in the footer's colour, rising from the middle of the footer's top edge, with a chevron that turns orange on hover. It's hidden until `main.js` finds the page long: at least 2400px and 1.5 windows tall (today the home page and the privacy policy, at every window size), so it never covers content and the footer line is untouched. **Rule: every long page, one that takes a few scrolls to reach the bottom, has the notch.** Because the button is in every page's footer and `main.js` decides by height, a long page gets it simply by having the standard footer: never leave the button out of a page's footer or hide it on one page, and don't add a second one. If a long page somehow doesn't show it, fix the thresholds (`MIN_HEIGHT` and `SCREENS` in `main.js`) rather than the page. Keep the short pages under them: the booking page reaches about 1300px on a phone. It's a `<button>`, not a link: a `href="#"` would resolve against the subpages' `<base>` and lead to the home page. It comes last in the footer so it's the last stop for the Tab key. If the footer's colour or the band above it changes, check that the notch still reads as part of the footer.

Each page holds its own copy, so a change to the footer goes into every `.html` page in the same commit (see "Copies to keep in sync"). If the text changes, update the footer line of `index.html.md` too.

Pages that can be shorter than the window (`404.html`, `impressum/index.html`, `privacy/index.html`, `quick-call/index.html`) have `class="page-fill"` on `<body>`, which keeps the footer at the bottom of the window however little content there is. A new page gets that class as well. `index.html` is always taller than the window and doesn't need it.

### Booking page

`quick-call/index.html` is the link Pavel sends to prospects who want a call: yourpricing.pro/quick-call/. It shows the Cal.com event `pavel-storozhuk/quick-call` as an inline calendar. On purpose, nothing links to it: not the menu, the footer, the sitemap, `llms.txt` or `index.html.md`. Like the legal pages it is `noindex`, and it isn't blocked in `robots.txt`, so search engines can read that.

- Cal.com's embed snippet is inline at the bottom of the page, pointed at `[data-booking]`, so no other page loads anything from Cal.com. The `privacy/index.html` section "Booking a call" says so; keep it true.
- The calendar follows the visitor's light or dark setting. Its orange (`cal-brand`), set per theme in the snippet's `ui` call, is the site's `--accent` in both, and in dark mode its backgrounds (`cal-bg`, `cal-bg-muted`) repeat the dark `--bg` and its day buttons (`cal-bg-emphasis`) `--bg-card`, so the calendar sits on the page instead of in a darker box. Change them together with those variables. `.booking_calendar` sets `color-scheme` to a single value (`light` or `dark`): Cal.com's script passes it into the iframe only then, and without it Chrome paints a white backdrop behind the calendar in dark mode. The page's `darkreader-lock` doesn't reach into the iframe, so a visitor's dark-mode extension can still recolour the calendar; that isn't a bug on the page.
- `forwardQueryParams` passes the page's query string on, so `quick-call/?name=Jane%20Doe&email=jane@example.com` opens the booking form already filled in.
- `.booking_calendar` keeps 600px free while the calendar loads, so the footer doesn't jump. Without JavaScript a `<noscript>` link to the same event on cal.com shows instead.

### Carousel

The What section's cards sit in one row that moves on by one card every 3 seconds, sliding right to left, in an endless loop, all as tall as the tallest card. The next card always peeks in at the right edge, so it's clear there are more: 3.3 cards in view from 992px (wide cards: three whole ones and part of the fourth), 2.4 from 768px, and on phones one card at 84% of the row; the cards are a gutter (24px) apart, as in the grid. A progress bar under the row shows where the cards in view sit among all eight (see below). Each card shows its number (`01` to `08`, `service-card_number`, 32px orange at weight 400, the font's lightest, to match the How icons' thin lines, on a 32px line so the digits sit 24px from the card's top and 16px above the title, like an icon's lines; hidden from screen readers) where the other cards have their icon; a new card takes the next number. Below 768px the cards are compact, like the How cards: the number (20px) on the title's line, the title at 18px and the text at 15px. To reorder the cards, renumber them and put the services in the same order in the JSON-LD, `index.html.md` and `llms.txt` (see "Copies to keep in sync").

```html
<div class="carousel reveal" data-carousel role="region" aria-label="Services" tabindex="0">
	<ul class="services services--carousel">
		<li class="service-card">
			<span class="service-card_number" aria-hidden="true">01</span>
			<h3>Title</h3>
			<p>Description.</p>
		</li>
	</ul>
</div>
<div class="carousel-progress reveal" data-carousel-progress aria-hidden="true">
	<div class="carousel-progress_track"><span class="carousel-progress_thumb"></span><span class="carousel-progress_thumb"></span></div>
</div>
```

- It's a native sideways scroller with scroll snapping, so touch, trackpads, Shift + wheel and the arrow keys (once it has focus) move it without any script; `main.js` adds the autoplay, the loop and mouse dragging. A vertical mouse wheel still scrolls the page.
- For the loop, `main.js` copies all the cards on both sides and, whenever the row comes to rest on a copy, jumps without animation to the matching original. The copies are `aria-hidden` and `inert`, so edit only the cards in `index.html`.
- Autoplay glides over 800ms (eased, frame by frame, with snapping off meanwhile: `is-animating`, and `is-dragging` while a mouse drags). It pauses while the mouse is over the row or it has keyboard focus, while it's less than half in view or the tab is hidden, and doesn't run at all with "reduce motion" on.
- The carousel's padding leaves room for the cards' shadows and negative margins cancel it, so the cards line up with the container; a mask fades cards out over that padding as they slide past the edges. The card width comes from the carousel's own width (`cqi` units). The scrollbar is hidden.
- The progress bar (`data-carousel-progress`, right after the carousel in the same container) is `aria-hidden`: it's only a visual cue. `main.js` updates it on every scroll frame. The orange part covers the cards in view, and while they run past the last card into the first it splits into two pieces, one at each end of the track (hence the two thumbs).

### How card

The How section uses the same service cards, each with its own icon (the What cards have numbers instead), in `<ul class="services services--two" data-fold>`: two per row from 768px instead of four from 992px. Add one with the service-card markup above, plus `reveal` on its `<li>` (`service-card reveal`), so it fades up with the others; the title is the point's first sentence, without the full stop. Keep the list in step with `index.html.md` (see "Copies to keep in sync").

Below 768px, so a phone doesn't scroll through six tall cards, the list becomes an accordion of small cards, 12px apart: a 28px icon on the left, the title (18px) beside it and the text (15px) under the title. `data-fold` makes the cards fold: each shows only its icon and title until tapped anywhere (`is-open`), and opening one closes the one open before. `main.js` turns each title into a button (`service-card_toggle`, with `aria-expanded` and a chevron that turns up while open) and back into plain text from 768px. The folded text stays in the page, so search engines get all of it. Without JavaScript the cards stay open.

### Process timeline (How section)

Under the How cards, a full-width card (`service-card service-card--wide`, titled "Battle-tested roadmap", with the route icon) holds `.process`, which shows the six stages of a project on a timeline, each numbered in an orange circle on the line, which runs on past the last stage and ends in an arrowhead (a CSS chevron), and, below it, the three ways to engage (Opportunity definition, Ready-to-launch pricing, Complete strategic pricing cycle) as bars covering the stages each one includes, each with its name and length inside ("**Opportunity definition** (4–6 weeks)"; the brackets come from CSS). On tablets (768–991px) the opportunity definition's bar only fits its name, so its length stands just after the bar, in the bar's colour and without brackets. From 768px the line and its numbered circles run along the top, each stage's title right under its number, and the stages and the bars share one six-column grid, so the bars end where their last stage does: the opportunity definition spans 2 columns, ready-to-launch pricing 5, and the complete cycle all 6, ending in a point. On phones the bars are hidden and `.process_plans` shows each engagement as a coloured title on one line (on narrow phones all three shrink together, via `cqi` units, so the longest still fits), then a row of the six stage numbers in small circles, filled in the engagement's colour for the stages it covers (CSS `nth-child`), outlined for the rest, with an arrow after the complete cycle's, and its length at the right end of that row (below 360px it may wrap under the dots). Each engagement has one colour for its bar, its dots and its title, taken from the pricing cycle diagram: grey, orange and black (`--plan-opportunity`, `--plan-launch`, `--plan-cycle`; in dark mode the grey and black lighten as they do in the diagram). The engagements appear twice in the markup, as the bars and as `.process_plans`; CSS shows one or the other, so screen readers get only one (the dots are `aria-hidden`). When an engagement's stages change, change its bar's span and its dots' `nth-child` together. The wide card sits as far below the grid as the cards are apart. Keep the stages and engagements in step with `index.html.md`.

### Logo

The menu's logo is The Bar Wordmark from the YourPricing.Pro design system (a claude.ai artifact; `logo.md` there has its rules), without its tagline: PAVEL | STOROZHUK in capitals, split by a thin orange bar. It's inline SVG in the brand link on every page (see "Copies to keep in sync"), so it takes the menu's colours: the name in `--nav-fg` (black, white on the phones' black bar, light in dark mode) and the bar in `--accent`. The link's `aria-label` carries the words.

- 17px tall (258px wide) at every width, 15px below 375px so the logo and the menu button stay on one line at 320px. Keep the capitals at least 12px tall, so the bar stays visible.
- Its margins set it in the bar's middle without stretching the 75px menu bar; check the bar's height after resizing it.
- Don't recolour, stretch or retype it. The paths come straight from the design system's `wordmark-name-on-light.svg`; to update the logo, copy the new paths in the same way. The design system also has a version with the YOUR PRICING PRO tagline; it was tried here and looked too big in the menu.

### Buttons

`btn btn--primary` (orange with white text; dark text in dark mode), `btn btn--white` (white on orange), plus `btn--large` for more padding. Buttons and form fields have 6px corners (the design system's `radius-sm`).

### Icons

Every icon comes from [Tabler Icons](https://tabler.io/icons) (outline style, v3.31, MIT licence), so they all share one look. Browse and search the set at tabler.io/icons and download the outline SVG (a local copy of the whole set is in `src/icons/tabler/`). The licence is in `licenses/tabler-icons.txt`.

Icons are inline SVG with class `icon`; they take their size from `font-size` and colour from `color`, like an icon font. The `.icon` rule draws them as 1.5px lines with rounded ends, so copy only the `d` values of the file's `<path>` elements (skip the first, `M0 0h24v24H0z`, an invisible bounding box) into one path:

```html
<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8l-4 4l4 4 M17 8l4 4l-4 4 M14 4l-4 16" /></svg>
```

An icon that looks off-centre although it is centred gets an offset `viewBox` instead of extra CSS: the coffee cup's `viewBox="-1 0 24 24"` moves it one unit right, so the cup and its handle look balanced in the circle.

Don't mix in icons from other sets (Font Awesome, Flaticon, …): that's how the page ended up with three different styles before.

## Behaviour (js/main.js)

| Hook | What it does |
|---|---|
| `data-slider` | Hero slider |
| `data-nav` | Navbar becomes fixed after 150px of scrolling, slides in after 350px, slides out when scrolling back up |
| `data-nav-toggle` | Mobile menu button; animates the menu named by its `aria-controls` open/closed and closes it when one of its links is followed |
| `.reveal` | Fades the element up when it scrolls into view (staggered by 50ms). The What carousel and its progress bar fade up as whole blocks, not card by card: a card would be clipped by the sideways scroller as it rose, and the trigger, which only looks at height, would fire for the cards and copies out of view too. In the orange contact band only the text and button fade up; the photo stays put |
| `data-shuffle` | Puts the element's children in a random order on every page load (the client logos) |
| `data-counters` / `data-count` / `data-count-done` | Counts numbers up over 7s when the section scrolls into view; a `data-count-done` element beside the number (the `+` in `$200M+`) appears when the count has finished |
| `data-contact` | Opens the contact form in a modal dialog instead of following the `mailto:` link (which stays as the fallback without JavaScript); the form posts to web3forms. Links to `#contact-section` (the menu's Contact) also open it, once the scroll to the contact band has stopped, and so does arriving at the page with that hash |
| `data-year` | Filled with the current year |
| `data-carousel` | Turns the What cards into an endless carousel: autoplay one card at a time (paused on hover, focus, out of view, and off with "reduce motion"), mouse drag, native swipe and scroll; moves the `data-carousel-progress` bar with it (see "Carousel") |
| `data-fold` | Below 768px, folds the How cards into an accordion: each shows its icon and title until tapped, one open at a time; the titles become buttons with `aria-expanded` (see "How card") |
| `data-to-top` | The footer's back-to-top notch: shown on long pages (at least 2400px and 1.5 windows tall), scrolls to the top (smoothly unless "reduce motion" is on) and moves keyboard focus to the logo |
| `data-lift` / `data-lift-clear` | Below 768px, lifts the contact band's photo 20px closer to the text (`is-lifted`) when the paragraph's last line ends left of the head, halving the gap above it; where the line runs on above the head, the photo stays put. `HEAD_LEFT` in `main.js` is where the head starts in `cta.webp`, so a new photo needs it checked |

## Images

- **Names** say where the image appears: `hero-1.webp`, `hero-2.webp`, `about.webp`, `about.jpg`, `cta.webp`, `404.webp`, `og.jpg` and `clients/<company>.svg`. A minor update (a tweak or a re-export, such as thinner lines in `pricing-cycle.svg`) keeps the file name, and no `?v=` is added to image links. Cloudflare and browsers cache images for 30 days by name, so some visitors see the old version for a while; that's acceptable. Only a complete replacement with a different image, or a rename Pavel asks for, gets a new name (e.g. `about-2.webp`), and then every reference to it is updated (`index.html`, the JSON-LD, `robots.txt`, this file).
- **Photos on the page are WebP**, which every supported browser shows, so no fallback is needed. Make them from the originals in `src/` with `cwebp -q 85 -m 6 -sharp_yuv -metadata icc` (the CTA photo, which is transparent, also with `-alpha_q 100 -exact`). If the source is a PNG, cwebp drops its colour profile; add it back with `webpmux -set icc srgb.icc`. The 404 photo is scaled to 1400px wide (`-resize 1400 1918`): it never shows wider than 690 CSS px, so this is still sharp on 2x screens. If its proportions change, update the ratio in the `.not-found` comment and the `min-height`s in `style.css`. `about.jpg` and `og.jpg` stay JPEG: the first is the `image` in the JSON-LD, the second the link preview, and link-preview crawlers don't all read WebP.
- **No metadata but the colour profile.** Photo editors and cameras write the author, editing dates, source file names and the camera's and lens's serial numbers into the file. `-metadata icc` (cwebp) and `-copy icc` (jpegtran) keep only the colour profile, so run every new photo through one of them before committing, even if it needs no other change.
- **Optimise losslessly** before committing, keeping the format and the sRGB colour profile:
  - PNG: `oxipng -o max --strip safe file.png`
  - JPEG: `jpegtran -copy icc -optimize -progressive -outfile out.jpg in.jpg`
  - SVG: svgo with `floatPrecision: 10` and `convertColors`, `inlineStyles`, `minifyStyles`, `mergePaths`, `convertPathData`, `convertTransform` and `convertShapeToPath` turned off. Rounding path data shifts anti-aliasing, and the dark styles in `pricing-cycle.svg` and the client logos match their exact `fill` values.

  Keep a result only if it is smaller and renders identically.
- **Originals** (full-size photos, design files, logo sources) stay in the git-ignored `src/`, not in the repo.
- **The diagram's words are outlines.** `pricing-cycle.svg` is shown with `<img>`, which can't use the page's fonts, so its six labels are paths drawn from Rethink Sans ExtraBold (800), not text (the `alt` text carries the words). To change one, outline it again from the font in `src/fonts/` (`src/fonts/outline-diagram-labels.py` is the script that did it, with fontTools and uharfbuzz) and keep the label's `fill`, so its dark colour still applies.

## Search engines and link previews

- **Keep the privacy policy true.** `privacy/index.html` names every provider that receives visitors' data (hosting, delivery, the contact form, email, the postal address, the booking page and its video calls) and says the site sets no cookies, apart from Cal.com's on the booking page, and uses no analytics. Adding or changing a provider, a cookie or a tracker means updating it and its date in the same commit. Cloudflare's Bot Fight Mode sets a cookie, so it stays off.
- **Link previews** use the Open Graph tags in `<head>` and `images/og.jpg` (1200×630, cropped from the first hero photo). After changing either, re-check a link with the [LinkedIn Post Inspector](https://linkedin.com/post-inspector/), which also refreshes LinkedIn's cache.
- **Favicons** live in `images/favicon/`: the Lapel icon from the YourPricing.Pro design system (the shirt V with the orange tie on a black rounded tile; see "Logo"), named `-2` since they replaced an earlier icon. `favicon-2.svg` is the design system's `favicon.svg` as it is, the one modern browsers use; the tile is black, so it reads on light and dark browser bars alike. `favicon-2.ico` (16/32/48) is rendered from that file, which is drawn a little heavier for small sizes; `apple-touch-icon-2.png` (180) and `icon-2-192.png`/`icon-2-512.png` (for `site.webmanifest` and the JSON-LD logo) from the design system's `avatar.svg`. There is no SVG renderer here: they were drawn with Pillow (in a throwaway Python virtual environment) at 16 times the size and scaled down, then run through oxipng. All are linked from every `.html` page, so a new set changes them all.
- **robots.txt** keeps every WebP (the photos on the page) and the client logos out of image search. `about.jpg` stays crawlable: it is the `image` in the JSON-LD. `og.jpg` is blocked only for Google Images (`Googlebot-Image`, which follows only its own group, so that group repeats the general rules): LinkedIn's and X's link-preview bots obey robots.txt, and blocking it for every crawler would drop the image from shared links.

## Checking a change

There is no test suite. Before calling a change done, check it in the built-in browser: start the `site` preview (`.claude/launch.json`, port 8765; outside Claude Code, `python3 -m http.server` and http://localhost:8000). Opening `index.html` straight from disk works too, but the footer links then show a folder listing instead of the legal pages. The site should look and behave the same unless the change is meant to alter it. Check:

- Widths on both sides of each breakpoint (e.g. 375, 767/768, 991/992, 1199/1200 and 1440px), in light and dark mode, and once with "reduce motion" on.
- The slider (autoplay, swipe), the What carousel (autoplay, the loop, drag, swipe, sideways wheel, arrow keys, pause on hover), the How accordion on phones (tap, keyboard, one open at a time, back to cards from 768px), the sticky navbar, the mobile menu, the counters, the reveal animations and the contact dialog (open, Esc, send).
- `404.html` (from 992px the photo and text centred between menu bar and footer, the head never cropped, also in a short window; below that the title, then the smaller square photo, centred, then the text, under the same gap as the other pages, as the About section puts its photo under its title), `impressum/index.html`, `privacy/index.html` and `quick-call/index.html` (the calendar loads, in both themes), and that the console shows no errors and no request returns 404.
- For a change that touches painting, stacking or transforms, compare screenshots before and after.

Report what you checked, and anything you couldn't.
