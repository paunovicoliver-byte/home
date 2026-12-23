# DRVENO design system ("Glazing bars")

Chosen 2026-12-23 with the frontend-design and ui-ux-pro-max skills for the redo
(`docs/superpowers/specs/2026-12-23-drveno-redo-design.md`).

## Subject, audience, job

A family workshop in Serbia that makes wooden windows, restores heritage windows and builds
tables and doors. Audience: homeowners and architects in Switzerland and Europe who value
craft. The site's job: get them to describe their project.

## The one bold move

**Looking through a window.** The hero photograph is divided by thin glazing bars into panes,
like a traditional window; the bars draw in once on page load. This is the memorable element.
Everything else stays quiet: no section eyebrows, no card shadows, no hover lifts, no
scroll-in animations, no arrows appended to buttons.

## Colour (materials, not mood)

| Token | Hex | Material | Use |
|---|---|---|---|
| `--lime` | `#E9EAE3` | limewashed plaster | page background |
| `--sky` | `#F7F7F3` | daylight through glass | raised surfaces, form fields |
| `--slate` | `#1F2629` | slate roof | text, dark bands |
| `--slate-2` | `#3E4A4E` | wet slate | secondary text (7.6:1 on lime) |
| `--glass` | `#4F6660` | old window glass | labels, quiet accents (5.1:1) |
| `--larch` | `#8A4A22` | linseed-oiled larch | links, the one warm accent (5.6:1) |
| `--putty` | `#C9C5B7` | window putty | glazing bars, rules |

Deliberately cooler and greyer than the beige/cream + terracotta default; follows the brief's
"natural paper, charcoal, oak, muted green, stone grey".

## Type

- **Spectral 500** (serif) for headlines: built for screens, proper č ć ž š đ, Cyrillic ready.
  Display tracking -0.02em, line-height 1.02–1.1.
- **Golos Text** (variable sans) for body, UI and forms: crisp, Cyrillic-first.
- Scale (1.25 ratio, fluid): 0.875 · 1 · 1.25 · 1.56 · 1.95 · 2.6 · 3.6 · 5.2 rem at the top end.
- Body 17–18 px, line-height 1.6, measure ≤ 68ch. Sentence case everywhere; no tracked caps.

## Layout

Left-aligned, asymmetric 12-column grid that echoes a two-sash window: wide image pane +
narrow text pane, swapping sides down the page.

```
HOME (desktop)
┌───────────────┬───────────────┬───────────────┐
│ hero photo    │  divided into │ panes by bars │
├───────────────┼───────────────┼───────────────┤
│ Wood, made    │               │               │
│ to live.  [Start your project] [Our work]     │
└───────────────┴───────────────┴───────────────┘
[ Windows (large pane)        ][ Heritage ][Tables]
[                             ][ Doors    ][Custom]
Windows should breathe too.   [ image pane        ]
Projects  ◀ ▢ ▢ ▢ ▢ ▶  (sideways strip, snap)
──────── slate band: Have something in mind? ────
```

## Shape and motion

- Square corners on images (they are framed like panes); 2 px radius on buttons and fields.
- Hairline putty rules only where they separate real content.
- One motion moment: glazing bars draw in over the hero (600 ms, once). Hover changes colour
  only. All motion off under `prefers-reduced-motion`.

## Quality floor

WCAG AA contrast (table above), 44 px targets, visible 2 px larch focus ring, no horizontal
scroll from 320 px, LCP image eager with `fetchpriority="high"`.
