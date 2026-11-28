/**
 * Phase 8 Task 4 — switchover bridge + React mounts.
 *
 * Phase 8 Task 5 — the controller is RETIRED: React owns every region (one
 * createRoot per region host; createRoot takes over the host's children —
 * the markup contracts are byte-equal, ids/classes are load-bearing), the
 * drawer frame chrome lives in chrome.ts (imperative over the static shell),
 * and data.ts is the single data + action layer.
 *
 * Ported: 1 (stats) · 2 (hosts) · 3 (bulk) · 7 (settings) · 6
 * (empty/load-more) · 4 (toolbar + list) · 5 (modals) · Task 5 (topbar,
 * restore/drawer sections, danger zone).
 */
/* Astryx foundation (v0.25.2): the layered stylesheets load FIRST in the
   entry module — reset -> astryx-base -> astryx-theme is the order the
   files declare among themselves, and Weboo's UNLAYERED stylesheets
   (globals.css + dashboard.css, linked in the shell head) always override
   every Astryx layer regardless of load order (the @layer contract). */
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "@astryxdesign/theme-neutral/theme.css";
/* the token bridge — UNLAYERED, so it overrides the layered theme defaults
   and points Astryx tokens at Weboo's authoritative palettes/shape (see
   docs/ui/astryx-bridge.md) */
import "../../src/dashboard/astryx-bridge.css";
import { createRoot } from "react-dom/client";
import { StatsRegion, HostsRegion, BulkRegion, ThemeRegion, DotsRegion, SwitchesRegion, LanguageRegion, EmptyRegion, ToolbarRegion, ListRegion, PreviewModalRegion, RestoreModalRegion, BookletModalRegion, BackupModalRegion, TopbarActionsRegion, RestoreSectionRegion, DangerSectionRegion } from "../../src/dashboard/App";
import { startData } from "../../src/dashboard/data";
import { AstryxIntlGate } from "../../src/dashboard/components/AstryxIntlGate";
import { initDrawerChrome } from "../../src/dashboard/chrome";

startData();
initDrawerChrome();

const mounts: Array<[Element, React.ReactElement]> = [];

const statsHost = document.querySelector(".stats");
if (statsHost) mounts.push([statsHost, <StatsRegion />]);

const hostsHost = document.getElementById("host-chips")?.closest(".set-sec");
if (hostsHost) mounts.push([hostsHost, <HostsRegion />]);

const bulkHost = document.querySelector(".list-bar");
if (bulkHost) mounts.push([bulkHost, <BulkRegion />]);

/* The three settings regions mount into their INNER hosts (not the
   .set-sec section): createRoot takes over the host's children, so a
   section-level mount erased the shell's h3 headings and the .color-dots
   flex wrapper — the bare dots then stacked as rows of the column-flex
   section (v0.8.2 regression). The shell owns the section chrome. */
const themeHost = document.getElementById("theme-radios");
if (themeHost) mounts.push([themeHost, <ThemeRegion />]);

/* v0.20.0 — the «زبان رابط کاربری» DROPDOWN (the language section's inner
   host — the shell owns the section chrome, the same region-mount contract) */
const languageHost = document.getElementById("language-select");
if (languageHost) mounts.push([languageHost, <LanguageRegion />]);

const dotsHost = document.getElementById("color-dots");
if (dotsHost) mounts.push([dotsHost, <DotsRegion />]);

const switchesHost = document.getElementById("behavior-host");
if (switchesHost) mounts.push([switchesHost, <SwitchesRegion />]);

const toolbarHost = document.querySelector(".toolbar");
if (toolbarHost) mounts.push([toolbarHost, <ToolbarRegion />]);

const groupsHost = document.getElementById("groups");
if (groupsHost) mounts.push([groupsHost, <ListRegion />]);

const emptyHost = document.getElementById("empty-host");
if (emptyHost) mounts.push([emptyHost, <EmptyRegion />]);

const hlModalHost = document.getElementById("hl-modal-host");
if (hlModalHost) mounts.push([hlModalHost, <PreviewModalRegion />]);

const restoreModalHost = document.getElementById("restore-modal-host");
if (restoreModalHost) mounts.push([restoreModalHost, <RestoreModalRegion />]);

const bookletModalHost = document.getElementById("booklet-modal-host");
if (bookletModalHost) mounts.push([bookletModalHost, <BookletModalRegion />]);

const backupModalHost = document.getElementById("backup-modal-host");
if (backupModalHost) mounts.push([backupModalHost, <BackupModalRegion />]);

const topbarHost = document.querySelector(".topbar-actions");
if (topbarHost) mounts.push([topbarHost, <TopbarActionsRegion />]);

const restoreSecHost = document.getElementById("restore-sec-host");
if (restoreSecHost) mounts.push([restoreSecHost, <RestoreSectionRegion />]);

const dangerSecHost = document.getElementById("danger-sec-host");
if (dangerSecHost) mounts.push([dangerSecHost, <DangerSectionRegion />]);

mounts.forEach(([host, el]) => { createRoot(host).render(<AstryxIntlGate>{el}</AstryxIntlGate>); });
