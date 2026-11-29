/**
 * The restore modal (the backup import) — audit R8 (Modals.tsx split): pure
 * move, body unchanged. Markup contract: h2#modal-title + the summary rows
 * + the imp-mode radio list + imp-cancel/imp-go.
 *
 * v0.25.2 Astryx modal migration (contents only — ModalShell untouched):
 * the summary rows are an Astryx MetadataList (semantic dt/dd, id preserved)
 * and the imp-mode radios an Astryx RadioList (the replace option's danger
 * copy rides the .warn class on OUR content inside the item — the radio's
 * own selected ink comes from the bridge). The hidden group label reuses
 * restore.title (zero new i18n keys). The action buttons stay Weboo .btn
 * (the 40px control law). The flow (mode state, busy guard, go/close) is
 * untouched.
 */
import { useState } from "react";
import { MetadataList, MetadataListItem, RadioList, RadioListItem } from "@astryxdesign/core";
import { format } from "../../../extension/shared/format.js";
import { APP_NAME, VERSION } from "../../../extension/shared/constants.js";
import { t } from "../../../extension/shared/i18n.js";
import { dash } from "../../../extension/dashboard/dashboard-data.js";
import { ModalShell, type ModalRequest } from "./modal-shared";

export function RestoreModal({ req, onClose, onImport }: {
  req: { open: boolean; payload: ModalRequest | null };
  onClose: () => void;
  onImport: (backup: Record<string, unknown>, mode: string) => Promise<void>;
}) {
  const backup = req.payload?.backup;
  const [mode, setMode] = useState("merge");
  const [busy, setBusy] = useState(false);

  /* merge is the per-open default — reset on the closed→open transition,
     adjusted DURING RENDER (React's store-information-from-previous-renders
     pattern). A passive effect flushes late in happy-dom (only on the next
     discrete event) and would clobber the first interaction after open; a
     render-time adjustment commits with the open render itself. On mount
     prevOpen starts at req.open, so the fresh default skips the reset. */
  const [prevOpen, setPrevOpen] = useState(req.open);
  if (req.open !== prevOpen) {
    setPrevOpen(req.open);
    if (req.open) setMode("merge");
  }

  async function go() {
    if (!backup || busy) return;
    setBusy(true);
    try {
      await onImport(backup, mode);
      onClose();
    } finally {
      setBusy(false);
    }
  }

  const count = backup ? ((backup.meta as { count?: number })?.count || Object.keys((backup.highlights as object) || {}).length) : 0;
  const b = backup as { name?: string; exportedAt?: number; version?: string } | undefined;
  const partial = !!(backup && (backup.meta as { partial?: boolean } | undefined)?.partial);

  return (
    <ModalShell id="modal" labelledBy="modal-title" open={req.open} onClose={onClose} overlayCloses={false}>
      <h2 id="modal-title">{t("restore.title")}</h2>
      <MetadataList id="modal-summary" className="modal-summary" orientation="vertical">
        <MetadataListItem label={t("modal.name")}>{(b && b.name) || APP_NAME}</MetadataListItem>
        <MetadataListItem label={t("modal.highlights")}>{dash.num(count)}</MetadataListItem>
        <MetadataListItem label={t("modal.exportDate")}>{b && b.exportedAt ? format.fmtDateTime(b.exportedAt) : "—"}</MetadataListItem>
        <MetadataListItem label={t("common.version")}>{"v" + ((b && b.version) || VERSION)}</MetadataListItem>
        {partial ? <MetadataListItem label={t("modal.type")}>{t("modal.partialValue")}</MetadataListItem> : null}
      </MetadataList>
      <RadioList label={t("restore.title")} isLabelHidden value={mode} onChange={(v) => setMode(v)}>
        <RadioListItem
          value="merge"
          label={<strong>{t("modal.merge")}</strong>}
          description={<span className="muted small">{t("modal.mergeDesc")}</span>}
        />
        <RadioListItem
          value="replace"
          label={<strong className="warn">{t("modal.replace")}</strong>}
          description={<span className="warn small">{t("modal.replaceDesc")}</span>}
        />
      </RadioList>
      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" id="imp-cancel" onClick={onClose}>{t("common.cancel")}</button>
        <button type="button" className="btn btn-primary" id="imp-go" disabled={busy} onClick={() => { void go(); }}>{t("modal.start")}</button>
      </div>
    </ModalShell>
  );
}
