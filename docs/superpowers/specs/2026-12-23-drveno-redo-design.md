# DRVENO website redo — design

Approved by Oliver on 2026-12-23 ("run with it").

## Intent

The current site has had three looks (light polish, dark cinematic, clean modern), but each was a
colour-and-font layer over the same page layouts. It still reads as a template. The redo should make
it feel like the home of a real woodworking atelier: image-led, calm, confident, in English, Swiss
German and Serbian (Latin).

## Goals

- New page structure and layout across the site, not only new styling.
- Homepage: full-screen photo with the tagline → large category tiles → "Windows should breathe too"
  feature → sideways-scrolling project strip → closing "Start a project" invitation.
- Other pages (windows, heritage, story, process, Switzerland, collection, products, projects,
  journal, start, contact, legal) get layouts in the same image-led language.
- Copy rewritten in all three languages so it doesn't read machine-written (unslop / humanizer
  guidance), keeping every fact and claim limit from the original brief.
- Visual direction from frontend-design and ui-ux-pro-max.
- Tested in a real browser (Playwright): every page in every language, phone to desktop.
- A Vercel preview link before anything merges.

## Non-goals

- No new product features, shop/cart, or CMS.
- No real photography (still placeholders; the slots are built for real photos).

## Anti-goals

- Must not lose anything that works today: enquiry/consultation/contact forms (Netlify Forms),
  translated validation, dataLayer events without PII, consent banner, hreflang/canonicals/sitemap,
  JSON-LD with inLanguage, localized 404s, language switch and remembered choice, offline file://
  browsing.
- Must not invent facts (prices, reviews, addresses, certifications, project details).
- Viewing or hosting the site must not need Node or any install.

## Constraints

- Output stays plain static HTML at the repository root, same URLs and slugs.
- Core Web Vitals targets: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms on mobile.
- WCAG 2.2 AA: contrast ≥ 4.5:1, keyboard, focus, reduced motion.
- Fonts must cover ä ö ü and č ć ž š đ (Cyrillic-ready).

## Approaches

1. **Regenerate from a source project (picked).** Restore the Astro source from history
   (commit 867b73a) into `source/`, rebuild layouts and copy there, and export plain HTML to the
   repository root with the existing export step. Every page stays consistent, translations live in
   one place, and the site itself stays plain HTML. Trade-off: the repository again contains a
   build tool, but only in `source/`, and nothing in it is needed to view or host the site.
2. **Hand-edit the 95 HTML files.** No tooling, but a layout change means editing every page in
   three languages; slow and error-prone, and drift between languages is likely.
3. **Make the Astro build the site again.** Simplest for me, but reverses the explicit decision to
   drop the build step for hosting.

## Decided

- Homepage structure as listed in Goals.
- Keep static HTML at the root; same URLs.
- Preview on Vercel before merge.

## My calls (correctable)

- `source/` holds the generator; the deploy excludes `source/` and `docs/`.
- Light, warm, editorial direction (the latest merged theme was light), with larger image-led
  layouts; final palette and type chosen with the design skills and recorded in the plan.

## Left to the builder

Exact component layouts per page, type scale, motion details, and the copy wording, within the
goals and anti-goals above.
