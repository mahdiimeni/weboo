# Persian project rules — the vibefarsi template, FILLED for Weboo

This is Weboo's filled copy of the vibefarsi one-page Persian/RTL summary.
`AGENTS.md` (at the repo root) is the operative one-page version; where this
file and `AGENTS.md` differ, **`AGENTS.md` and the shipped UI win**. The
original template text (the "Where to put it" / "Going further" sections at
the end) stays below for reference.

The template's bracketed choices are FILLED here: register = light
conversational, font = bundled Vazirmatn. The Tailwind class examples of the
upstream template are replaced with Weboo's vanilla-CSS logical properties
(Weboo has no Tailwind).

---

## Persian / RTL rules for this project

This product is for Persian (Farsi) speakers in Iran. Apply these rules to
every file you touch, without being reminded.

### Language and register
- All user-facing text is Persian: labels, placeholders, errors, empty states,
  toasts, `aria-label`, page titles, metadata. Code identifiers, props, file
  names, commit messages stay English.
- Register: **light conversational («میشه»، «می‌تونید»، «کنید»)** — this is
  what the shipped UI speaks. Never mix the two in one screen. Never
  «می‌باشد»، «لازم به ذکر است»، «در راستای».
- No English defaults in copy: never «Oops», «Something went wrong»,
  «Submit», «Loading».
- Orthography: ZWNJ (نیم‌فاصله) in compounds (می‌شود، ثبت‌نام، سفارش‌ها),
  Persian ی and ک, «گیومه» for quotes, «،» «؟» punctuation, no em dashes.

### Direction and layout
- `<html lang="fa" dir="rtl">` once; nothing else sets `dir` except LTR
  controls (phone, email, OTP, IBAN, card, URL, code).
- Logical CSS properties only (vanilla CSS — Weboo has no Tailwind):
  `margin-inline`/`padding-inline`, `inset-inline-start/end`,
  `text-align: start`, `border-inline-start`. Never physical `margin-left`,
  `padding-right`, `left:`, `text-align: left`; use `gap`, never `space-x`.
- Do not use `flex-row-reverse` to "fix" RTL order.
- "Next"/"submit" arrows point left (`ArrowLeft`); drawers open from the start
  edge.

### Typography
- Font: **Vazirmatn** — the variable woff2 is BUNDLED at `extension/fonts/`
  (declared in `globals.css` for the pages and `mark-style.css` for the
  content widgets, served via `web_accessible_resources`; the Dastkhat bundle
  is retired). There is no `--font-sans` custom property — the stacks are
  `Vazirmatn, 'Segoe UI', Tahoma, sans-serif`. Never Inter, Roboto, Geist or
  `system-ui` alone; never a remote font URL.
- `letter-spacing: 0` on Persian; no `tracking-*`, no `uppercase`.
- Body 14px (Weboo's dashboard/popup density), line-height 1.8; headings
  line-height ≥ 1.2; buttons/labels 1.5 (the 40px control system).

### Numbers, money, dates
- Visible digits are Persian ۰–۹; values, URLs, API payloads keep Latin digits.
- Thousands separator «٬», decimal «٫», percent «٪» after the number.
- Money: Weboo has none — do not invent currency formatting (per `AGENTS.md`).
  (Template rule for other projects: «۱۲٬۴۵۰٬۰۰۰ تومان», unit after the
  number; never «$» or «Toman».)
- Dates are Jalali (شمسی) in the UI, week starts Saturday, Friday is the
  weekend; store UTC ISO 8601; time zone `Asia/Tehran` (+03:30, no DST).
- Relative time in Persian («۲ ساعت پیش»).

### Forms and validation
- Label above the field; placeholder is an example, not a label.
- Normalize Persian and Arabic-Indic digits before validating.
- Mobile: 11 digits starting `09` (also accept `+98`). National ID: 10 digits
  with the mod-11 checksum. IBAN: `IR` + 24 digits, mod-97. Card: 16 digits,
  Luhn. Postal code: 10 digits.
- Errors under the field, specific: «شماره موبایل باید ۱۱ رقم باشد و با ۰۹
  شروع شود.»

### Components and colors
- Components: Weboo's own React components (`src/dashboard/components/`) and
  — for new surface work — Astryx through the token bridge
  (`docs/ui/astryx-bridge.md`). Do not add shadcn or another LTR kit.
- Colors only from Weboo's palette vars (`--bg/--card/--text/--muted/--line/
  --accent/--danger/--info` + the Graphite `--r-*/--press/--depth-*` layer).
  No hex/oklch in component rules.
- Radius from the Graphite `--r-*` mapping (controls 10–12, surfaces 16,
  overlays 16).

### Before you finish
- Grep the diff for physical properties:
  `padding-left|padding-right|margin-left|margin-right|left:|right:|text-align: left|text-align: right`.
- Check every visible number is Persian and every date is Jalali.
- Read every new string aloud in Persian: would an Iranian product ship it?

---

## Where to put it

| Tool | File | Note |
|---|---|---|
| Claude Code | `CLAUDE.md` at the repo root | Or keep this file at `docs/persian-rules.md` and add `@docs/persian-rules.md` to `CLAUDE.md`. |
| Codex | `AGENTS.md` at the repo root | Codex reads it on every session. |
| Cursor | `.cursor/rules/persian.mdc` | Add a frontmatter with `alwaysApply: true`. |
| Other agents | `AGENTS.md` | Most tools read it; otherwise paste into the system prompt. |

## Going further

The full skills cover each topic in depth and trigger on their own when the
task matches: `persian-rtl-ui`, `persian-ui-copy`, `persian-conversational`,
`persian-formal`, `jalali-calendar`, `iran-validation`, `persian-seo`.
Install any of them with `npx vibefarsi add <slug>`. For the craft side
(design system discipline, layout shift, type scale, touch targets, motion
by name) pair this with the `ui-craft-rules` guide; `vibefarsi init` writes
both into `docs/` and a compact block into `AGENTS.md`.
