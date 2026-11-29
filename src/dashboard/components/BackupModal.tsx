/**
 * The selective backup modal (بک‌آپ انتخابی) — audit R8 (Modals.tsx split).
 *
 * v0.25.2 Astryx modal migration (contents only — ModalShell untouched):
 * the three hand-rolled .sel-list checkbox groups become Astryx CheckboxLists
 * (collection mode: value=string[] ↔ the immutable Set semantics — the
 * onChange rebuilds the Set from the new values). The .sel-list class stays
 * on the CheckboxList root (the scroll container's border/max-height css
 * hooks survive), the section titles ride isLabelHidden group labels with
 * the same i18n keys, and the rich row content (dir=auto titles, the host,
 * the counts) moves into the item's label/endContent ReactNodes. The live
 * count line (role=status) and the action buttons are untouched.
 *
 * Sites / articles / tags as three checkbox lists over the
 * dash.backupSelectionOptions rows. Union semantics (a record matching ANY
 * checked row is exported) is stated in the status line; the live count and
 * the export run through the injected countOf/onExport — the data layer's
 * bindings to the store's ONE matching rule, so the component stays a pure
 * selection surface. Nothing selected (or nothing matching) keeps the
 * download disabled. Same overlay/modal family: Escape + انصراف close;
 * overlay clicks don't.
 */
import { useState } from "react";
import type { BackupSelection } from "../../types/storage";
import { format } from "../../../extension/shared/format.js";
import { t, count } from "../../../extension/shared/i18n.js";
import { CheckboxList, CheckboxListItem } from "@astryxdesign/core";
import { ModalShell, type ModalRequest, type BackupSelectionOptions } from "./modal-shared";
import { SelSection, SelEmpty } from "./sel-shared";

export function BackupModal({ req, onClose, options, countOf, onExport }: {
  req: { open: boolean; payload: ModalRequest | null };
  onClose: () => void;
  options: BackupSelectionOptions;
  countOf: (sel: BackupSelection) => number;
  onExport: (sel: BackupSelection) => Promise<void>;
}) {
  const [hosts, setHosts] = useState<Set<string>>(new Set());
  const [articles, setArticles] = useState<Set<string>>(new Set());
  const [tags, setTags] = useState<Set<string>>(new Set());

  /* fresh selection per open — the modal is a one-shot picker. The reset
     rides the closed→open transition ADJUSTED DURING RENDER (React's
     store-information-from-previous-renders pattern): a passive effect
     flushes late in happy-dom (only on the next discrete event, never on
     timers) and would clobber the first interaction right after open — the
     race the modal tests kept hitting. A render-time adjustment commits
     synchronously with the open render itself; on mount prevOpen starts at
     req.open so the fresh defaults skip the reset. */
  const [prevOpen, setPrevOpen] = useState(req.open);
  if (req.open !== prevOpen) {
    setPrevOpen(req.open);
    if (req.open) { setHosts(new Set()); setArticles(new Set()); setTags(new Set()); }
  }

  const sel: BackupSelection = { hosts: Array.from(hosts), articles: Array.from(articles), tags: Array.from(tags) };
  const picked = hosts.size + articles.size + tags.size;
  const matched = picked ? countOf(sel) : 0;
  const canGo = picked > 0 && matched > 0;
  const o = options || { sites: [], articles: [], tags: [] };

  return (
    <ModalShell id="backup-modal" labelledBy="backup-title" open={req.open} onClose={onClose} overlayCloses={false}>
      <h2 id="backup-title">{t("sel.title")}</h2>
      <p className="muted small">{t("sel.desc")}</p>

      <SelSection title={t("sel.sites")} hint={t("sel.sitesHint")}>
        {o.sites.length ? (
          <div className="sel-list" role="group" aria-label={t("sel.sitesAria")}>
          <CheckboxList
            label={t("sel.sitesAria")}
            isLabelHidden
            value={Array.from(hosts)}
            onChange={(vals) => setHosts(new Set(vals))}
          >
            {o.sites.map((s) => (
              <CheckboxListItem
                key={s.host}
                value={s.host}
                label={s.host}
                endContent={<span className="muted small">{count("common.nArticles", s.articles)}</span>}
              />
            ))}
          </CheckboxList>
          </div>
        ) : (
          <SelEmpty text={t("sel.emptySites")} />
        )}
      </SelSection>

      <SelSection title={t("sel.articles")} hint={t("sel.articlesHint")}>
        {o.articles.length ? (
          <div className="sel-list" role="group" aria-label={t("sel.articlesAria")}>
          <CheckboxList
            label={t("sel.articlesAria")}
            isLabelHidden
            value={Array.from(articles)}
            onChange={(vals) => setArticles(new Set(vals))}
          >
            {o.articles.map((a) => (
              <CheckboxListItem
                key={a.key}
                value={a.key}
                label={<span className="sel-label" dir="auto">{format.excerpt(a.title, 60) || t("common.untitled")}</span>}
                endContent={
                  <>
                    <span className="muted small sel-side">{a.host}</span>
                    <span className="muted small">{count("common.nHighlights", a.count)}</span>
                  </>
                }
              />
            ))}
          </CheckboxList>
          </div>
        ) : (
          <SelEmpty text={t("sel.emptyArticles")} />
        )}
      </SelSection>

      <SelSection title={t("sel.tags")} hint={t("sel.tagsHint")}>
        {o.tags.length ? (
          <div className="sel-list" role="group" aria-label={t("sel.tagsAria")}>
          <CheckboxList
            label={t("sel.tagsAria")}
            isLabelHidden
            value={Array.from(tags)}
            onChange={(vals) => setTags(new Set(vals))}
          >
            {o.tags.map((tag) => (
              <CheckboxListItem
                key={tag.tag}
                value={tag.tag}
                label={<span className="sel-label" dir="auto">{tag.tag}</span>}
                endContent={<span className="muted small">{count("common.nArticles", tag.count)}</span>}
              />
            ))}
          </CheckboxList>
          </div>
        ) : (
          <SelEmpty text={t("sel.emptyTags")} />
        )}
      </SelSection>

      <div className="sel-status muted small" id="backup-status" role="status">
        {picked === 0
          ? t("sel.pickOne")
          : matched === 0
            ? t("sel.noMatch")
            : count("sel.status", matched)}
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" id="backup-cancel" onClick={onClose}>{t("common.cancel")}</button>
        <button
          type="button"
          className="btn btn-primary"
          id="backup-go"
          disabled={!canGo}
          onClick={() => { if (canGo) void onExport(sel).then(onClose); }}
        >
          {t("sel.download")}
        </button>
      </div>
    </ModalShell>
  );
}
