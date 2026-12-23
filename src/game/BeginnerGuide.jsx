import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import { BaseDialog } from "../components/dialogs/BaseDialog.jsx";
import Tray from "./Tray.jsx";
import "./beginner-guide.css";

export function useBeginnerGuide(game, preview = import.meta.env.DEV) {
  const key = "ygis.guide." + game;
  const [phase, setPhase] = useState(() => {
    try {
      const choice = localStorage.getItem(key);
      if (choice === "solo") return null;
      return preview || !choice ? "ask" : null;
    }
    catch { return "ask"; }
  });

  function choose(accepted) {
    if (!accepted || !preview) {
      try { localStorage.setItem(key, accepted ? "seen" : "solo"); }
      catch { /* Private browsing can disable storage. */ }
    }
    setPhase(accepted ? "play" : null);
  }

  return {
    asking: phase === "ask", active: phase === "play", choose,
    start: () => setPhase("play"), stop: () => setPhase(null)
  };
}

export function GuidedTray({ guide, items, onHint, onPointerDown, ...props }) {
  const { t } = useTranslation();
  const panel = useRef(null);
  const card = guide.active && items[0];
  const needsHint = card?.hint && props.hintId !== card.id;
  const dragging = !!props.draggingId;

  useEffect(() => {
    if (!card) return;
    panel.current.scrollIntoView?.({ block: "nearest" });
    panel.current.querySelector(".region-hint")?.focus({ preventScroll: true });
  }, [card?.id]);

  function skip() {
    if (props.hintId) onHint(props.hintId);
    guide.stop();
  }

  return <>
    <BaseDialog open={guide.asking} title={t("Want a hand?")} icon="🧭"
      className="guide-invite" onClose={() => guide.choose(false)}
      footer={<>
        <button className="secondary" onClick={() => guide.choose(false)}>{t("Play on my own")}</button>
        <button data-initial-focus onClick={() => guide.choose(true)}>{t("Show me how")}</button>
      </>}>
      <p>{t("Let's try one card together. I'll show you how to find a clue and drop the card on the map.")}</p>
    </BaseDialog>
    {card ?
      <div ref={panel} className="guide-panel" data-step={needsHint ? "hint" : "drag"}>
        <Tray {...props} items={[card]} onHint={onHint}
          onPointerDown={needsHint ? () => {} : onPointerDown} />
        <div className="guide-coach">
          <div role="status">
            <strong>{needsHint ? t("1 · Find a clue") : t("2 · Make a match")}</strong>
            <p>{needsHint ? t("Tap Map hint on the {{item}} card.", { item: t(card.n) })
              : dragging ? t("Let go over the glowing target!")
              : t("Drag {{item}} onto the glowing target. Then let go!", { item: t(card.n) })}</p>
          </div>
          <button type="button" onClick={skip}>{t("Skip guide")}</button>
        </div>
      </div>
      : <Tray {...props} items={items} onHint={onHint} onPointerDown={onPointerDown} />}
  </>;
}
