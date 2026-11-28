/**
 * Phase 8 Task 4 slice 7 — the «ظاهر» theme picker as a React component.
 *
 * Replaces the controller's buildThemeRadios() writes into #theme-radios.
 * Registry driven (THEME_KEYS/THEMES from constants.js — a new theme = a
 * registry entry).
 *
 * v0.25.2 Astryx drawer migration — the hand-rolled .tcard mini-cards
 * become an Astryx RadioList (real radios, name="hlx-theme" preserved):
 * each row carries the SAME mini canvas (.tcard-prev with the per-theme
 * variant) as startContent and the registry label. The theme hint rides the
 * row's aria-label (label + hint announced together) — matching the old
 * hover-only title attribute, which was never visible text. Horizontal
 * orientation keeps the one-row family. The radio contract survives (value/onChange reports
 * the key); the visual theme side-effect (applyThemeAction) stays with the
 * caller — this component only reports selection.
 */
import { RadioList, RadioListItem } from "@astryxdesign/core";
import type { ThemeKey } from "../../types/settings";
import { THEME_KEYS } from "../../../extension/shared/constants.js";
import { t } from "../../../extension/shared/i18n.js";
import type { TranslationKey } from "../../shared/i18n";
/* Short description of each theme (ex-dashView.THEME_HINTS — the view
   retired with Task 5) as i18n keys (v0.14.0). */
export const THEME_HINTS: Record<string, TranslationKey> = {
  auto: "theme.autoHint",
  light: "theme.lightHint",
  dark: "theme.darkHint",
};

export function ThemeRadios({ theme, onSelect }: { theme: ThemeKey; onSelect: (key: ThemeKey) => void }) {
  /* the registry keys are plain strings at runtime — the ThemeKey union
     is the compile-time view (types-contract pins the parity) */
  const KEYS = THEME_KEYS as ThemeKey[];
  const cur = KEYS.indexOf(theme) !== -1 ? theme : "auto";
  return (
    <RadioList
      label={t("dash.themeGroupAria")}
      isLabelHidden
      value={cur}
      onChange={(v) => { if (v !== cur) onSelect(v as ThemeKey); }}
      orientation="horizontal"
    >
      {KEYS.map((k) => (
        <RadioListItem
          key={k}
          value={k}
          label={t(("theme." + k) as TranslationKey)}
          aria-label={t(("theme." + k) as TranslationKey) + " — " + t(THEME_HINTS[k])}
          startContent={
            <span className={"tcard-prev tcard-prev-" + k} aria-hidden="true">
              <span className="tp-bar" />
              <span className="tp-line" />
              <span className="tp-dot" />
            </span>
          }
        />
      ))}
    </RadioList>
  );
}
