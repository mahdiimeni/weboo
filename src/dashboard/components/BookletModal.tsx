/**
 * The booklet & Markdown export modal (v0.6.0; picker + font — Task 88) —
 * audit R8 (Modals.tsx split): pure move, body unchanged.
 *
 * The booklet window: the Markdown block (unchanged), the booklet's article
 * picker (the shared .sel-list family over the dash.articleOptions rows —
 * nothing picked means ALL articles, the pure layer's default-all rule,
 * surfaced in the status line), and the booklet block's radio groups
 * (format / color / font) read at click time. The component is a pure
 * selection surface: options and the export ride injected props (the same
 * contract as BackupModal); the live highlight count is summed from the rows
 * themselves — they carry the exact comparable values.
 */
import { useEffect, useRef, useState } from "react";
import type { BookletBuildOptions, BookletFontId } from "../../types/booklet";
import { dash } from "../../../extension/dashboard/dashboard-data.js";
import { format } from "../../../extension/shared/format.js";
import { sanitizeFontFamily } from "../../../extension/shared/booklet-export.js";
import { t, count } from "../../../extension/shared/i18n.js";
import { CheckboxList, CheckboxListItem, RadioList, RadioListItem } from "@astryxdesign/core";
import { ModalShell, SumRow, type ModalRequest, type BackupSelectionOptions } from "./modal-shared";
import { SelSection, SelEmpty } from "./sel-shared";

export function BookletModal({ req, onClose, stats, articleOptions, fontOptions, onMarkdown, onBooklet }: {
  req: { open: boolean; payload: ModalRequest | null };
  onClose: () => void;
  stats: { total: number; notes: number; pages: number; sites: number };
  articleOptions: BackupSelectionOptions["articles"];
  fontOptions: Array<{ id: BookletFontId; label: string }>;
  onMarkdown: () => Promise<void>;
  onBooklet: (format: string, mode: string, options: BookletBuildOptions) => Promise<void>;
}) {
  const [fmt, setFmt] = useState("html");
  const [colorMode, setColorMode] = useState("color");
  const [articles, setArticles] = useState<Set<string>>(new Set());
  const [font, setFont] = useState<BookletFontId>("vazir");
  const [customFont, setCustomFont] = useState("");
  const [busy, setBusy] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  void setBusy; /* reserved for per-format pending UX; md/bk buttons gate on their own promises */

  /* fresh picker per open — the one-shot pattern. The state reset rides the
     closed→open transition ADJUSTED DURING RENDER (React's
     store-information-from-previous-renders pattern): a passive effect
     flushes late in happy-dom (only on the next discrete event, never on
     timers) and would clobber the first interaction right after open — the
     race the modal tests kept hitting. A render-time adjustment commits
     synchronously with the open render itself; on mount prevOpen starts at
     req.open so the fresh defaults skip the reset. The cancel-button focus
     stays a passive effect — a DOM side effect sets no state, so nothing to
     clobber. */
  const [prevOpen, setPrevOpen] = useState(req.open);
  if (req.open !== prevOpen) {
    setPrevOpen(req.open);
    if (req.open) {
      setFmt("html");
      setColorMode("color");
      setArticles(new Set());
      setFont("vazir");
      setCustomFont("");
    }
  }
  useEffect(() => {
    if (req.open) { try { cancelRef.current?.focus(); } catch (e) { /* noop */ } }
  }, [req.open]);

  const s = stats || { total: 0, notes: 0, pages: 0, sites: 0 };
  const ao = articleOptions || [];
  const fo = fontOptions || [];
  const pickedCount = articles.size;
  const pickedHighlights = ao.reduce((sum, a) => (articles.has(a.key) ? sum + a.count : sum), 0);

  return (
    <ModalShell id="booklet-modal" labelledBy="booklet-title" open={req.open} onClose={onClose} overlayCloses={false}>
      <h2 id="booklet-title">{t("bk.title")}</h2>
      <div className="modal-summary" id="booklet-summary">
        <SumRow k={t("modal.highlights")} v={dash.num(s.total)} />
        <SumRow k={t("sel.articles")} v={dash.num(s.pages)} />
        <SumRow k={t("stats.notes")} v={dash.num(s.notes)} />
      </div>

      <section className="exp-sec">
        <h3>Markdown</h3>
        <p className="muted small">{t("bk.mdDesc")}</p>
        <button type="button" className="btn btn-primary" id="md-go" disabled={busy} onClick={() => { void onMarkdown().then(onClose); }}>
          {t("bk.mdBtn")}
        </button>
      </section>

      <SelSection title={t("bk.pickerTitle")} hint={t("bk.pickerHint")}>
        {ao.length ? (
          <div className="sel-list" role="group" aria-label={t("bk.pickerAria")}>
            <CheckboxList
              label={t("bk.pickerAria")}
              isLabelHidden
              value={Array.from(articles)}
              onChange={(vals) => setArticles(new Set(vals))}
            >
              {ao.map((a) => (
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
        <div className="sel-status muted small" id="booklet-status" role="status">
          {pickedCount === 0
            ? t("bk.allArticles")
            : t("bk.pickedStatus", { n: dash.num(pickedHighlights), m: dash.num(pickedCount) })}
        </div>
      </SelSection>

      <section className="exp-sec">
        <h3>{t("bk.printTitle")}</h3>
        <p className="muted small">{t("bk.printDesc")}</p>
        <RadioList label={t("bk.formatAria")} isLabelHidden value={fmt} onChange={(v) => setFmt(v)}>
          <RadioListItem
            value="html"
            label={<strong>{t("bk.html")}</strong>}
            description={<span className="muted small">{t("bk.htmlDesc")}</span>}
          />
          <RadioListItem
            value="pdf"
            label={<strong>{t("bk.pdf")}</strong>}
            description={<span className="muted small">{t("bk.pdfDesc")}</span>}
          />
        </RadioList>
        <RadioList label={t("bk.colorAria")} isLabelHidden value={colorMode} onChange={(v) => setColorMode(v)}>
          <RadioListItem
            value="color"
            label={<strong>{t("bk.color")}</strong>}
            description={<span className="muted small">{t("bk.colorDesc")}</span>}
          />
          <RadioListItem
            value="bw"
            label={<strong>{t("bk.bw")}</strong>}
            description={<span className="muted small">{t("bk.bwDesc")}</span>}
          />
        </RadioList>
        <RadioList label={t("bk.fontAria")} isLabelHidden value={font} onChange={(v) => setFont(v as BookletFontId)}>
          {fo.map((f) => (
            <RadioListItem
              key={f.id}
              value={f.id}
              label={<strong>{t("bk.fontDefault", { name: f.label })}</strong>}
              description={<span className="muted small">{t("bk.fontDesc")}</span>}
            />
          ))}
          <RadioListItem
            value="custom"
            label={
              <span className="radio-txt">
                <strong>{t("bk.fontCustom")}</strong>
                <span className="muted small">{t("bk.fontCustomDesc")}</span>
                {/* always enabled — focusing it selects the custom radio (the
                    row's interactive children keep their own behavior per
                    Astryx's rich-label contract), so the net UX matches the
                    old disabled-until-selected input */}
                <input
                  type="text"
                  id="bk-custom-font"
                  dir="auto"
                  value={customFont}
                  maxLength={60}
                  placeholder={t("bk.fontCustomPlaceholder")}
                  onFocus={() => setFont("custom")}
                  onChange={(e) => setCustomFont(e.target.value)}
                />
              </span>
            }
          />
        </RadioList>
        <button
          type="button"
          className="btn btn-primary"
          id="bk-go"
          disabled={busy || (font === "custom" && !sanitizeFontFamily(customFont))}
          onClick={() => { void onBooklet(fmt, colorMode, { articles: Array.from(articles), font: font, customFont: font === "custom" ? customFont : undefined }).then(onClose); }}
        >
          {t("bk.build")}
        </button>
      </section>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" id="bk-cancel" ref={cancelRef} onClick={onClose}>{t("common.close")}</button>
      </div>
    </ModalShell>
  );
}
