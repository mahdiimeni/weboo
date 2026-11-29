# Weboo ⇄ Astryx token bridge

**Status:** foundation, v0.25.2. **Authoritative:** this document + `AGENTS.md`
(«Astryx integration — precedence and constraints»). The implementation is
[`src/dashboard/astryx-bridge.css`](../../src/dashboard/astryx-bridge.css),
imported in `entrypoints/dashboard/main.tsx` immediately after
`@astryxdesign/theme-neutral/theme.css`.

## The mechanism

- Astryx's theme tokens live in `@layer astryx-theme`
  (`@astryxdesign/theme-neutral/theme.css`) and are written as `light-dark()`
  pairs driven by the page's `color-scheme` — which Weboo's theme system
  already sets (`theme-boot.js` + `domkit.applyTheme`).
- The bridge is an **unlayered** stylesheet that re-declares the Astryx tokens
  as `var(...)` references to **Weboo's** tokens. Unlayered declarations
  always override layered ones, so Astryx components resolve Weboo's values
  while every Astryx component's internal layering stays intact.
- Because the bridge re-exports Weboo's **theme-scoped** vars, Astryx
  components follow light/dark and language switches automatically — no
  second theme pipeline.

## Which side is authoritative

| Concern | Authoritative | Astryx's role |
|---|---|---|
| Color (surfaces, text, borders, statuses) | Weboo's palettes (`dashboard.css`/`popup.css` — dark values exact-frozen by `uitheme.test.ts`) | consumes them through the bridge |
| Shape (radius) | Weboo's Graphite `--r-*` mapping | `--radius-element/inner` bridged (10px/6px); containers map to `--r-surface` |
| Type | Weboo's bundled Vazirmatn stacks | `--font-family-body/heading` bridged to Vazirmatn |
| Spacing | Astryx's own 4px-based scale | **kept** — the two grids agree; re-mapping to `--sp-*` would fight Astryx's internal arithmetic |
| Motion/press | Weboo's `--motion/--motion-ease/--press` | not bridged yet (Astryx components use their own durations; revisit when a surface needs motion parity) |
| Copy | Weboo's 12-language i18n (`t()`/`count()`) | Astryx catalogs localize only Astryx's own chrome via `InternationalizationProvider` (locale follows `data.ts`; en fallback) |
| Direction | Weboo's `html[dir]` + logical properties | the provider resolves locale direction contextually; it never writes the document direction |

## The accent decision (read before styling any Astryx component)

Astryx's `--color-accent` family means **the primary-action ink** (its neutral
theme ships near-black/near-white). Weboo's law is the inverse: **amber
(`--accent`) is for small highlights; primary actions are `--primary`.**
Therefore the bridge maps the whole Astryx accent family to Weboo's
`--primary/--primary-foreground/--hover` — an Astryx Button renders like a
Weboo primary control. Weboo's amber reaches Astryx components only through
the **warning** status tokens (deliberate: amber is our small-highlight/warning
ink). Do not bridge `--color-accent` to `--accent`.

## Selection semantics (phase 1, 2026-11-28 — `b8846a3`)

Selection is **primary-ink everywhere** — there is no amber selection in
Weboo. The bridge resolves it for every Astryx control automatically
(`--color-accent → --primary`), and the hand-rolled selection states in
`dashboard.css`/`popup.css` declare `--primary` directly (filter chips, the
segmented sort control, the color-dot active ring, the checked switch tracks
with their inverted knobs — pinned by the «قرارداد انتخاب» tests in
`tests/unit/uitheme.test.ts`). Amber keeps only its sanctioned roles: the
brand tile, the ink-line lead marker, and non-selection hovers. The six
highlight marker hues are CONTENT, not selection — they are never bridged
and never carry selection state.

## Focus semantics (phase B, 2026-11-29)

Focus is **primary-ink everywhere**, parallel to selection: the bridge makes
every Astryx control's focus ring resolve `--primary` by construction (the
ring rides the same accent family), and the hand-rolled focus affordances in
`dashboard.css`/`popup.css` declare `--primary` directly — the global
`:focus-visible` ring, the search-box `:focus-within` border, the drawer
controls' rings (switch track, segmented items, color dots, section heads),
the language select's and host-add field's focus borders, the item peek
ring, and the popup's whole focus family (button, icon button, switch,
highlight items) — pinned by the «قرارداد فوکوس» tests in
`tests/unit/uitheme.test.ts`. The one deliberate exception is
`.danger-confirm input:focus`, which keeps its **danger** border: a red
destructive field must not read as safe-to-proceed the moment it is
focused. The input's own `.radio-txt input:focus` border has been primary
since the 2c migration.

## Status family mapping

| Astryx token | Weboo source |
|---|---|
| `--color-error*` / `--color-border-error` | `--danger` / `--danger-bg` / `--danger-h` / `--danger-line` |
| `--color-success*` / `--color-border-success` | `--ok-text` / `--ok-bg` / `--ok-line` |
| `--color-info*` / `--color-border-info` | `--info-h` / `--info-soft` / `--info-line` |
| `--color-warning*` | `--accent` / `--accent-h` / `--accent-soft` (the amber, deliberately) |

## Conventions for surface work

1. Render Astryx components **inside the region hosts** — never modify the
   byte-stable shells.
2. Every user-visible string goes through `t()`/`count()` — never Astryx's
   catalogs, never hardcoded English (Persian copy rules apply to Astryx
   labels).
3. Never restyle an Astryx component with raw hex/px or Weboo class names:
   change the **bridge** or the **theme tokens**, and only there. If a needed
   token is not bridged yet, extend `astryx-bridge.css` first.
4. The plain-CSS path only — no StyleX compiler/build plugin unless a concrete
   swizzle/template need is documented (per `AGENTS.md`).
5. Gates: the 4-command chain stays authoritative; `astryx doctor` is
   supplementary (foundation state: pass 13, warn 0, fail 0).
