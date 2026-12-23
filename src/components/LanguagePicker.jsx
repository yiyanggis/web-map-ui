import { useRef, useState, useEffect } from "react";
import { languages, selectLanguage, useTranslation } from "../i18n.js";
import us from "flag-icons/flags/4x3/us.svg";
import cn from "flag-icons/flags/4x3/cn.svg";
import jp from "flag-icons/flags/4x3/jp.svg";
import es from "flag-icons/flags/4x3/es.svg";

const flags = { en: us, "zh-CN": cn, ja: jp, es };
const label = code => <><img src={flags[code]} alt="" width="24" height="18" /><span lang={code}>{languages[code]}</span></>;

export default function LanguagePicker() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const current = i18n.language;
  function close() {
    setOpen(false);
    trigger.current.focus();
  }
  useEffect(() => {
    if (!open) return;
    root.current.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    const outside = e => { if (!root.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function navigate(e) {
    if (e.key === "Escape" && open) return close();
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (!open) return setOpen(true);
    const buttons = [...root.current.querySelectorAll("[aria-pressed]")];
    const step = e.key === "ArrowDown" ? 1 : -1;
    const index = (buttons.indexOf(e.target) + step + buttons.length) % buttons.length;
    buttons[e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : index].focus();
  }
  function leave(e) {
    const next = e.relatedTarget;
    // Safari does not focus tapped buttons: focus moves to a focusable ancestor such as
    // #root[tabindex="-1"]. Closing then would remove the option before its click fires.
    if (next && !e.currentTarget.contains(next) && !next.contains(e.currentTarget)) setOpen(false);
  }
  return <div className="language-control" ref={root} onKeyDown={navigate}
    onBlur={leave}>
    <button type="button" ref={trigger} className="language-picker" aria-expanded={open}
      aria-label={t("Language") + " · " + languages[current]} onClick={() => setOpen(!open)}>
      {label(current)} <span aria-hidden="true">{open ? "⌃" : "⌄"}</span>
    </button>
    {open && <div className="language-options" role="group" aria-label={t("Language")}>
      {Object.keys(languages).map(code => <button key={code} type="button" aria-pressed={code === current}
        onClick={() => { selectLanguage(code); close(); }}>{label(code)}</button>)}
    </div>}
  </div>;
}
