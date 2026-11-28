/**
 * Phase 8 Task 4 slice 6 — the empty state as a React component.
 *
 * Replaces the view's renderEmptyState() writes into #empty. Markup contract
 * byte-equal: div.empty#empty[hidden] > .empty-ic > svg + p.empty-t#empty-title
 * + p.muted.small#empty-sub. Two copy variants (the controller's hasRecords
 * flag): an empty store invites the first highlight; a filtered-out store
 * points at the filters.
 *
 * v0.25.2 Astryx foundation — the fresh-install branch gains ONE Astryx
 * Button (the foundation's proof component): «تنظیمات» opens the settings
 * drawer, the natural first-run step. It renders ONLY when the store has no
 * records at all (the filtered-out state keeps its exact markup), and the
 * label rides the existing i18n key — zero new dictionary entries.
 */
import { Button } from "@astryxdesign/core";
import { t } from "../../../extension/shared/i18n.js";

export function EmptyState({ shown, hasRecords, onOpenSettings }: {
  shown: boolean;
  hasRecords: boolean;
  /** v0.25.2 — the fresh-install CTA's handler (the region injects setDrawerOpen) */
  onOpenSettings?: () => void;
}) {
  return (
    <div className="empty" id="empty" hidden={!shown}>
      <div className="empty-ic" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11Z" />
        </svg>
      </div>
      <p className="empty-t" id="empty-title">
        {hasRecords ? t("empty.noResults") : t("empty.first")}
      </p>
      <p className="muted small" id="empty-sub">
        {hasRecords
          ? t("empty.noResultsSub")
          : t("empty.firstSub")}
      </p>
      {!hasRecords && onOpenSettings ? (
        <div style={{ marginTop: 16 }}>
          <Button label={t("dash.settings")} onClick={onOpenSettings} />
        </div>
      ) : null}
    </div>
  );
}
