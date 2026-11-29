# AGENTS.md — Weboo (وبو)

Project rules for every agent working in this repository. The full Persian/RTL
rule source is [`docs/agents-md-persian.md`](docs/agents-md-persian.md)
(the vibefarsi template, filled for Weboo; where it differs from this file,
this file wins). The craft side lives in [`docs/ui-craft-rules.md`](docs/ui-craft-rules.md)
and the skills in `.claude/skills/`.

## Persian / RTL rules for this project

This product is for Persian (Farsi) speakers in Iran. Apply these rules to
every file you touch, without being reminded.

### Language and register
- All user-facing text is Persian: labels, placeholders, errors, empty states,
  toasts, `aria-label`, page titles, metadata. Code identifiers, props, file
  names, commit messages stay English.
- Register: **light conversational («میشه»، «می‌تونید»، «کنید»)** — this is what
  the shipped UI already speaks. Never mix with the formal register in one
  screen. Never «می‌باشد»، «لازم به ذکر است»، «در راستای».
- No English defaults in copy: never «Oops», «Something went wrong»,
  «Submit», «Loading».
- Orthography: ZWNJ (نیم‌فاصله) in compounds (می‌شود، ثبت‌نام، سفارش‌ها),
  Persian ی and ک, «گیومه» for quotes, «،» «؟» punctuation, no em dashes.

### Direction and layout
- `<html lang="fa" dir="rtl">` is set once in each page shell; nothing else
  sets `dir` except LTR islands (file names, URLs, code, the LTR demo cards).
- Logical CSS properties only: `padding-inline`/`margin-inline`,
  `inset-inline-start/end`, `text-align: start`, `border-inline-start`. Never
  physical `padding-left`, `margin-right`, `left:`, `text-align: left`,
  `border-left` on RTL content.
- Do not use `flex-direction: row-reverse` to "fix" RTL order.
- "Next"/"submit" arrows point left; the drawer opens from the start edge.

### Typography
- Font: the **Vazirmatn local stack** — the variable woff2 is BUNDLED at
  `extension/fonts/` (declared in `globals.css` for the pages and
  `mark-style.css` for the content widgets, served via
  `web_accessible_resources`; SIL OFL 1.1 beside the file; the v0.24
  Dastkhat bundle is retired). The extension is offline and CSP-safe;
  never add external/remote font imports.
- `letter-spacing: 0` on Persian; no `text-transform: uppercase`.
- Body line-height 1.8; headings ≥ 1.2; buttons/labels 1.5 (the control
  system: buttons and inputs are exactly 40px tall).

### Numbers, money, dates
- Visible digits are Persian ۰–۹ through **`format.faNum` — the one home**
  (`extension/shared/format.js`); values, URLs, API payloads keep Latin digits.
- Dates are Jalali through `format.fmtDate` (same module); store timestamps
  as UTC epoch numbers.
- There is no money in Weboo — don't invent currency formatting.

### Forms and validation
- Label above the field; placeholder is an example, not a label.
- Errors appear as Persian toasts near the action, specific, never generic.

### Components and colors
- VibeFarsi components are VENDORED at `vendor/vibefarsi/` (button, calendar,
  price — with `lib/utils.ts`/`lib/jalali.ts`; unimported reference code,
  typecheck- and eslint-excluded — see `vendor/vibefarsi/README.md`).
  DECISION (2026-10-25): they stay as typed REFERENCE material — no product
  use case for them yet, nothing imports them. When a feature needs one,
  ADOPT it into the page and port its classes to Weboo's token system (no
  Tailwind in this repo) — styling comes from **Weboo's own token system**:
  palette vars live in
  `extension/dashboard/dashboard.css` and `extension/popup/popup.css`
  (`--bg/--card/--text/--muted/--line/--accent/--danger/--info`, **frozen by
  `tests/unit/uitheme.test.ts`** — «دارک دست نزن»: the dark values are exact-
  pinned, the light values have contrast floors). Never add a fresh hex/oklch
  to a component rule.
- Shape/depth/motion/spacing ride the **Graphite token layer in
  `extension/globals.css`** (loaded FIRST in both shells; the page palettes
  deliberately shadow its four colliding names): components read `--r-*`
  (mapped to `--shape-control/surface/overlay`), `--press` (scale 0.98),
  `--depth-*` (cards are flat + inset top highlight; only overlays get depth),
  `--primary/--primary-foreground` (theme-correct via the mapping) and
  `--sp-2/3/4/5` (the 4px grid). Do not hardcode a new radius, duration,
  shadow or off-grid padding; amber (`--accent`) is for small highlights —
  primary actions are `--primary`.
- Control height is 40px (`.btn`, `.icon-btn`, text inputs).

### Before you finish
- Grep the diff for physical properties: `padding-left|margin-right|left:|right:|text-align: left|letter-spacing` on Persian content.
- Check every visible number went through `faNum` and every date through `fmtDate`.
- Read every new string aloud in Persian: would an Iranian product ship it?
- Run the gate: `bun run typecheck && bun run lint && bun run test && bun run build:wxt`.

## Astryx integration — precedence and constraints

Astryx (the component system whose agent block follows) is adopted as the UI
component layer for new surface work. Where the Astryx block conflicts with
the rules above, **Weboo's rules win**:

- **RTL:** the Persian/RTL rules above are absolute. `InternationalizationProvider`
  follows the app's language state (`src/dashboard/data.ts`); it never owns the
  document direction (`html[dir]` stays Weboo's).
- **Copy:** every user-facing string flows through the 12-language i18n
  (`src/shared/i18n` — `t()`/`count()`); Astryx's shipped catalogs are fallback
  chrome only. The Persian register and orthography rules apply to every
  Astryx component label.
- **Color:** Weboo's palette vars are the only color source (the frozen
  palettes + Graphite mapping above). Astryx components read the **token
  bridge** — [`docs/ui/astryx-bridge.md`](docs/ui/astryx-bridge.md),
  implemented in `src/dashboard/astryx-bridge.css` (unlayered, imported after
  theme.css) — never the neutral defaults and never raw hex. The bridge maps
  Astryx's accent family to Weboo's `--primary` (NOT the amber) and the
  status families to Weboo's frozen status tokens; read the doc before
  styling any Astryx component.
- **Markup:** the page shells stay byte-stable (region hosts, ids, `data-i18n*`
  attributes — pinned by packaging/i18n tests). Astryx components render
  INSIDE the region hosts; they never replace the shells.
- **Dependencies:** any Astryx usage lands together with its `package.json` +
  `bun.lock` sync in the same commit (the v0.25.1 incident).
- **Gates:** `bun run typecheck && bun run lint && bun run test && bun run
  build:wxt` stays THE gate; `astryx doctor` is a supplementary check. The
  plain-CSS path only — no StyleX compiler/build plugin unless a concrete,
  documented need appears.

#### Current sanctioned exceptions (v0.25.2 phase 3 — extend only with a stop-and-report)

1. **40px control height via a documented inline exception** — the BulkToggle
   Astryx Button carries `style={{ height: 40 }}`: Astryx's own sizes top out
   at 36px, and the 40px control law wins per the precedence rules.
2. **Native `<select>` for LanguageSelect** — Astryx Selector is a
   portal/layer-based combobox that would clip inside the scrollable drawer,
   and LayerProvider is deliberately unwired; the native select preserves the
   40px row, RTL and keyboard semantics.
3. **Modal contents-only** — ModalShell owns the frame (overlay, Escape,
   focus, scroll overflow, margin-auto centering) and stays byte-stable;
   Astryx Dialog primitives are not used at the frame level — modal CONTENTS
   migrate, the shell does not.
4. **PreviewModal is intentionally custom** — a reading surface with no form
   controls to gain from Astryx.

<!-- ASTRYX:START -->
Astryx v0.7.17 · 174 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- THEMES: palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app (`editor set <name> spacing tight`), never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page: `editor how "<ask>"` names the `set … --on <part>` line. No app yet: `astryx experimental theme preview app <dir>` makes a starter app that shows the theme. To make or change a theme (colors, fonts, corners, spacing, a look from a picture), prefer the experimental theme editor over hand-written theme files: `astryx experimental theme editor new <name> --like neutral`, then `editor set <name> <thing> <value>` or `editor how "<what you want>"`; wire it with `astryx theme add <name>`; after each change look at it with `astryx experimental theme editor show <name> --png` (takes pictures of real components) and open the PNGs it writes; a theme change is not done until you have looked at the pictures. In code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
