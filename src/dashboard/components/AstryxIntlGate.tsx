/**
 * The Astryx i18n gate — wraps every dashboard React root (main.tsx) so
 * Astryx components resolve their locale from the app's language state (the
 * data.ts snapshot), per the AGENTS precedence rules:
 *  - the provider never owns the document direction — html[dir] stays
 *    Weboo's (theme-boot + ui.applyLangNow);
 *  - the 12-language i18n (shared/i18n) stays the source of truth for
 *    product copy; Astryx's shipped catalogs only localize Astryx's own
 *    chrome strings, with the en fallback when a locale is missing.
 */
import { InternationalizationProvider } from "@astryxdesign/core";
import { useSyncExternalStore, type ReactNode } from "react";
import { getData, subscribeData } from "../data";
import { t } from "../../../extension/shared/i18n.js";

/* Astryx's own chrome strings resolve from ITS catalogs, which ship no fa
   (Persian) locale — the one leak the Persian-first rule must plug. The gate
   injects Weboo's translations for the internal keys the rendered components
   actually use, keyed by the ACTIVE locale (today: only the Token remove
   button's '@astryx.token.remove'; extend this map when a new Astryx chrome
   string becomes user-visible). The {label} placeholder passes through
   Weboo's t() untouched (no params) — Astryx's translator interpolates it. */
function astryxOverrides(): Record<string, string> {
  return { "@astryx.token.remove": t("astryx.tokenRemove") };
}

export function AstryxIntlGate({ children }: { children: ReactNode }) {
  const { lang } = useSyncExternalStore(subscribeData, getData);
  return (
    <InternationalizationProvider locale={lang} messages={{ [lang]: astryxOverrides() }}>
      {children}
    </InternationalizationProvider>
  );
}
