# DRVENO Website Redo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the DRVENO site's layouts, visual design and copy (EN / DE-CH / SR) as a new image-led atelier site, still delivered as plain static HTML at the repository root.

**Architecture:** Restore the Astro source from commit `867b73a` into `source/`, redesign it there, and export plain HTML (relative URLs, one classic script) to the repository root with `source/scripts/export.mjs`. The root stays the deployable site; `source/` and `docs/` are excluded from deploys. Verification is a static QA script over the exported HTML plus a Playwright browser suite over HTTP and `file://`.

**Tech Stack:** Astro 7 (build-time only), sharp, @fontsource (self-hosted fonts), esbuild (bundled with Astro, for the classic script), playwright-core with `/opt/pw-browsers/chromium-*/chrome-linux/chrome`, Vercel for the preview.

**Spec:** `docs/superpowers/specs/2026-12-23-drveno-redo-design.md`

## Global Constraints

- Same URLs and slugs as today (`/en/windows/`, `/de/fenster/`, `/sr/prozori/`, …); no page removed.
- Root output is plain HTML/CSS/JS: viewing or hosting needs no Node or install; works from `file://`.
- Must keep: Netlify Forms (`quote`, `consultation`, `contact`), translated validation, dataLayer events without PII, consent banner + Consent Mode defaults denied, hreflang (`en`, `de-CH`, `sr-RS`, `x-default`→EN), self canonicals, sitemap, JSON-LD with `inLanguage`, localized 404s, language switch + remembered choice.
- No invented facts: no prices, reviews, addresses, certifications, project places/years/quotes. European Heritage Hub wording keeps its "not an endorsement or partnership" note.
- German: Swiss Standard German, `ss` never `ß`. Serbian: Latin script with č ć ž š đ.
- LCP ≤ 2.5 s, CLS ≤ 0.1 on mobile; hero image `loading="eager"` + `fetchpriority="high"`.
- WCAG 2.2 AA: text contrast ≥ 4.5:1, visible focus, keyboard operable, `prefers-reduced-motion` honoured, touch targets ≥ 44 px.
- Fonts cover ä ö ü č ć ž š đ and ship Cyrillic subsets.
- Contact placeholders unchanged in meaning; WhatsApp links use `wa.me/<digits>` (no `+`).

## Review Focus

- Serbian and German headlines are longer than English: oversized display type must not overflow or cause horizontal scroll at 320 px (test: no-horizontal-scroll at 320 px on every redesigned page in all three languages — Task 1 harness, extended per task).
- The sideways project strip must work with keyboard and touch and must not trap vertical scrolling on phones (test in Task 3).
- Opening the exported site from disk: every internal link must resolve to an `index.html`, not a folder listing (test: `file://` suite, Task 1, re-run in Task 8).
- Reduced-motion visitors must see final, readable content with no transforms (test: emulate `reduce`, assert `.reveal` elements are visible, Task 2).
- A re-export must not delete or overwrite `source/`, `docs/`, `README.md`, `.claude/`, `netlify.toml` (test: export script guard, Task 1).

---

### Task 1: Restore source, export pipeline and verification harness

**Files:**
- Create: `source/` ← `git archive 867b73a src astro.config.mjs tsconfig.json package.json package-lock.json scripts/qa.mjs scripts/e2e.mjs scripts/generate-placeholders.mjs src/lib/host-files.mjs`
- Create: `source/scripts/export.mjs`
- Create: `source/scripts/file-test.mjs`
- Modify: `source/scripts/qa.mjs`, `source/scripts/e2e.mjs` (DIST = repository root; relative-href selectors)
- Modify: `source/src/config/site.ts` (`whatsapp: '381000000000'`)
- Create: `.vercelignore` (`source/`, `docs/`, `README.md`, `netlify.toml`)

**Interfaces:**
- Produces: from `source/`, `npm run site` = `astro build && node scripts/export.mjs ..`; `npm run qa`; `npm run e2e`; `npm run filetest`. Every later task ends by running these four.
- Produces: `export.mjs <outDir>` — replaces only the managed paths `index.html 404.html favicon.svg robots.txt sitemap.xml _redirects _headers .nojekyll en de sr assets css js`; rewrites root-relative URLs to relative; bundles `src/scripts/main.ts` with esbuild (iife, es2020, unminified) to `js/site.js`; moves the stylesheet to `css/site.css`; renames `_astro/` → `assets/`; rewrites absolute `/_astro/` URLs to `/assets/`.

- [ ] **Step 1:** Restore the files above into `source/` and run `npm ci` in `source/`. Expected: install succeeds.
- [ ] **Step 2:** Write `export.mjs` with an `assertSafeOut(outDir)` guard that throws if any managed path would resolve outside `outDir`, and that never touches unmanaged paths. Test: `node scripts/export.mjs /tmp/x` on an empty dir creates only managed paths; a dir containing `source/` and `docs/` keeps them untouched.
- [ ] **Step 3:** Point `qa.mjs` and `e2e.mjs` at the repository root; switch e2e menu selectors to `a[href$="<slug>/"]`; add `file-test.mjs` (root redirect, CSS loaded, hero image, `site.js` ran, menu link → `index.html`, language switch, gallery, German validation, no script errors).
- [ ] **Step 4:** Baseline: `npm run site && npm run qa && npm run e2e && npm run filetest`. Expected: QA "✓ All static QA checks passed", e2e "✓ All browser checks passed", file test all ✓. The exported pages are the 867b73a design (the merged CSS theme is intentionally replaced by the redo).
- [ ] **Step 5:** Commit `source/`, `.vercelignore` and the regenerated root.

### Task 2: Design system and site frame

**Files:**
- Modify: `source/src/styles/global.css` (tokens, type scale, layout primitives, motion)
- Modify: `source/src/layouts/Base.astro` (font imports/preloads)
- Modify: `source/src/components/Header.astro`, `Footer.astro`, `LangSwitch.astro`, `MobileCta.astro`, `ConsentBanner.astro`
- Create: `docs/design-system.md` (palette, fonts, scale, spacing, motion — decided with frontend-design + ui-ux-pro-max, persisted with the skill's `--persist --output-dir docs` if used)

**Interfaces:**
- Produces: CSS custom properties used by all later tasks: `--bg`, `--bg-alt`, `--surface`, `--text`, `--text-2`, `--muted`, `--accent`, `--line`, `--serif`, `--sans`, `--step--1 … --step-6`, `--gutter`, `--max`, `--space-section`; utility classes `.container`, `.section`, `.eyebrow`, `.display`, `.h1`, `.h2`, `.h3`, `.lead`, `.btn`, `.btn--ghost`, `.btn--light`, `.link-arrow`, `.media`, `.reveal`.

- [ ] **Step 1:** Add e2e checks: header and footer render on every page type in all languages; body text contrast ≥ 4.5:1 computed from `--text` on `--bg`; with `emulateMedia({reducedMotion:'reduce'})` every `.reveal` is visible. Run e2e. Expected: contrast/reduced-motion checks fail until tokens exist.
- [ ] **Step 2:** Choose the direction (warm light editorial, image-led) with frontend-design and ui-ux-pro-max; record it in `docs/design-system.md`; implement tokens, type and frame. Keep EB Garamond (proper Serbian carons) unless the chosen serif is verified to render č ć ž š đ cleanly at display size.
- [ ] **Step 3:** `npm run site && npm run qa && npm run e2e && npm run filetest`. Expected: all pass.
- [ ] **Step 4:** Commit.

### Task 3: Homepage

**Files:**
- Modify: `source/src/views/Home.astro`, `source/src/components/Hero.astro`, `CategoryGrid.astro`, `CtaBand.astro`
- Create: `source/src/components/ProjectStrip.astro`

**Interfaces:**
- Consumes: Task 2 tokens/classes; `getProjects()`, `projectPath()` from `source/src/lib/pages.ts`.
- Produces: `<ProjectStrip locale projects />` rendering `section.project-strip > ul[data-strip][tabindex="0"]` of project cards, usable by other pages.

- [ ] **Step 1:** Add e2e checks for `/en/`, `/de/`, `/sr/`: order of sections is hero → `.cats` → `.windows-feature` → `.project-strip` → `.cta-band`; hero image eager/high priority; `.project-strip [data-strip]` has `scrollWidth > clientWidth` at 390 px, scrolls with `ArrowRight` when focused, and a vertical wheel over it still scrolls the page; no horizontal page scroll at 320 px. Run e2e. Expected: FAIL (strip missing).
- [ ] **Step 2:** Implement the homepage per the spec's structure.
- [ ] **Step 3:** Run the four commands. Expected: all pass.
- [ ] **Step 4:** Commit.

### Task 4: Story-telling pages (windows, heritage, story, process, switzerland)

**Files:**
- Modify: `source/src/views/Windows.astro`, `Heritage.astro`, `Story.astro`, `Process.astro`, `Switzerland.astro`, `source/src/components/ProcessSteps.astro`, `BeforeAfter.astro`, `SectionHead.astro`

**Interfaces:**
- Consumes: Task 2 classes; `ProjectStrip` from Task 3.

- [ ] **Step 1:** Add e2e checks: each page has one `h1`, a full-bleed hero image (eager), at least one `.media` image section; heritage keeps the European Heritage Hub note text; Switzerland consultation form still submits (mocked POST) with localized success; no horizontal scroll at 320 px in all languages. Run. Expected: new layout checks fail.
- [ ] **Step 2:** Implement the layouts in the image-led language.
- [ ] **Step 3:** Run the four commands. Expected: all pass.
- [ ] **Step 4:** Commit.

### Task 5: Collection, products, projects, journal

**Files:**
- Modify: `source/src/views/Work.astro`, `Product.astro`, `Projects.astro`, `Project.astro`, `Journal.astro`, `Article.astro`, `source/src/components/ProductCard.astro`, `ProjectCard.astro`, `ArticleCard.astro`, `Gallery.astro`

- [ ] **Step 1:** Add e2e checks: product page shows name, wood, dimensions, "Request a quote" and "Customize this piece" linking to the start page with `type` and `piece`; `view_item` and `select_item` events still pushed; project filters work and `portfolio_filter` fires; gallery next/prev works; no horizontal scroll at 320 px. Run. Expected: layout checks fail.
- [ ] **Step 2:** Implement.
- [ ] **Step 3:** Run the four commands. Expected: all pass.
- [ ] **Step 4:** Commit.

### Task 6: Forms and system pages (start, contact, legal, thanks, 404)

**Files:**
- Modify: `source/src/views/Start.astro`, `Contact.astro`, `Legal.astro`, `System.astro`, `source/src/components/EnquiryForm.astro`

- [ ] **Step 1:** Existing e2e journey (validation localized, multipart POST, success text, PII-free dataLayer) plus: form fields ≥ 44 px tall, focus ring visible on each input. Run. Expected: new checks fail where the redesign changed styles.
- [ ] **Step 2:** Implement.
- [ ] **Step 3:** Run the four commands. Expected: all pass.
- [ ] **Step 4:** Commit.

### Task 7: Copy rewrite in three languages

**Files:**
- Modify: `source/src/i18n/copy/*.ts`, `source/src/i18n/ui.ts`, `source/src/content/**/*.yml`

- [ ] **Step 1:** Run unslop and humanizer over the English copy, then the German (Swiss, `ss`) and Serbian (Latin) copy, keeping every fact, claim limit and the Heritage Hub note. Keep keys and structure unchanged.
- [ ] **Step 2:** QA additions: no `ß` in any `de/` page; every `sr/` page contains č/ć/ž/š/đ; no English UI strings on DE/SR pages (existing); titles and descriptions still unique. Run the four commands. Expected: all pass.
- [ ] **Step 3:** Commit.

### Task 8: Final verification, preview and pull request

- [ ] **Step 1:** Full run of the four commands; throttled mobile LCP (1.6 Mbps, 150 ms RTT, 4× CPU) on home, windows, product, project and start pages in DE. Expected: LCP ≤ 2500 ms, CLS ≤ 0.1.
- [ ] **Step 2:** Deploy a Vercel preview of the repository root (respecting `.vercelignore`); open home in EN/DE/SR on the preview URL and confirm 200s.
- [ ] **Step 3:** Push the branch, open the pull request with the preview link and verification results, and send screenshots.
