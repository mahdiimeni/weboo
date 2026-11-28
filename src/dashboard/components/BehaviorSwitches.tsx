/**
 * Phase 8 Task 4 slice 7 — the «رفتار» switches as a React component.
 *
 * Replaces the controller's els.setToolbar/setBadge change listeners. The
 * checked state mirrors the settings snapshot (the data layer's optimistic
 * update makes the toggle instant), onToggle reports {key, value}.
 *
 * v0.25.2 Astryx drawer migration — the hand-rolled .switch-box markup is
 * replaced by the Astryx Switch (label after the track — the component's
 * 'end' default IS the arrangement Weboo had). The ids survive (the test
 * contract + any future deeplinks), the labels ride the same i18n keys, and
 * the selected ink comes from the token bridge (--color-accent → --primary).
 * onToggle reports {key, value} exactly as before.
 */
import { Switch } from "@astryxdesign/core";
import { t } from "../../../extension/shared/i18n.js";

interface Props {
  showToolbar: boolean;
  showBadge: boolean;
  onToggle: (key: "showToolbar" | "showBadge", value: boolean) => void;
}

export function BehaviorSwitches({ showToolbar, showBadge, onToggle }: Props) {
  return (
    <>
      <Switch
        id="set-toolbar"
        htmlName="hlx-show-toolbar"
        label={t("behavior.toolbar")}
        value={showToolbar}
        onChange={(checked) => onToggle("showToolbar", checked)}
      />
      <Switch
        id="set-badge"
        htmlName="hlx-show-badge"
        label={t("behavior.badge")}
        value={showBadge}
        onChange={(checked) => onToggle("showBadge", checked)}
      />
    </>
  );
}
