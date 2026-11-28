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

export function AstryxIntlGate({ children }: { children: ReactNode }) {
  const { lang } = useSyncExternalStore(subscribeData, getData);
  return (
    <InternationalizationProvider locale={lang}>
      {children}
    </InternationalizationProvider>
  );
}
