# vendor/vibefarsi — reference code, NOT product UI

Vendored **VibeFarsi** component reference, installed 2026-10-25
(`components/ui/button.tsx`, `calendar.tsx`, `price.tsx` + `lib/utils.ts`,
`lib/jalali.ts`; moved here from `components/ui/` + `lib/` in the Astryx
foundation cleanup).

**Nothing in the repo imports this code.** It is kept as typed REFERENCE
material only (the 2026-10-25 decision in `AGENTS.md`):

- It is **excluded from typecheck** (`tsconfig.json` → `exclude: ["vendor"]`)
  and from eslint (`eslint.config.mjs` → `ignores`). Its internal
  `@/lib/utils` path-alias import is therefore inert.
- When a product feature genuinely needs one of these components, the
  documented path is to **ADOPT it into the page** (port its classes to
  Weboo's token system) — never to import it from here.
- For new UI, use Weboo's own components (`src/dashboard/components/`) and,
  since the Astryx foundation, Astryx through the token bridge
  (`docs/ui/astryx-bridge.md`).
