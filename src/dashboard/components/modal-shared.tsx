/**
 * The modal family's shared infrastructure (audit R8 — Modals.tsx split;
 * the dead useModalRequest/modalBridge hook was removed in the Astryx
 * foundation cleanup — the modals receive req as props):
 * pure moves, no behavior change).
 *
 * Markup contract (byte-equal with the shell template's modals):
 *   .modal#...[hidden] > .modal-card[role=dialog][aria-modal][aria-labelledby]
 * Overlay-click closing is per-modal via overlayCloses; every open modal
 * installs its own Escape listener (the old single chain's branches, moved
 * to the owners).
 */
import { useEffect } from "react";

export interface ModalRequest {
  kind: "restore" | "booklet" | "backup";
  backup?: Record<string, unknown>;
}

export function ModalShell({ id, labelledBy, cardClassName, cardId, cardTabIndex, cardDir, cardRef, open, onClose, overlayCloses, children }: {
  id: string;
  labelledBy: string;
  cardClassName?: string;
  cardId?: string;
  cardTabIndex?: number;
  cardDir?: string | undefined;
  cardRef?: React.RefObject<HTMLDivElement | null>;
  open: boolean;
  onClose: () => void;
  overlayCloses: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      className="modal"
      id={id}
      hidden={!open}
      onClick={overlayCloses && open ? (e) => { if (e.target === e.currentTarget) onClose(); } : undefined}
    >
      <div
        className={"modal-card" + (cardClassName ? " " + cardClassName : "")}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        id={cardId}
        tabIndex={cardTabIndex}
        dir={cardDir}
        ref={cardRef}
      >
        {children}
      </div>
    </div>
  );
}

export function SumRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="sum-row">
      <span className="muted">{k}</span>
      <strong>{v}</strong>
    </div>
  );
}

/** The picker's rows — dash.backupSelectionOptions' return shape. */
export interface BackupSelectionOptions {
  sites: Array<{ host: string; articles: number }>;
  articles: Array<{ key: string; host: string; title: string; count: number }>;
  tags: Array<{ tag: string; count: number }>;
}
