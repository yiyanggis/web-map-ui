import { useId, useState } from "react";
import { useTranslation } from "../../i18n.js";
import { BaseDialog } from "./BaseDialog.jsx";
import "../../styles/survey.css";

// Questions use stable IDs and option values. Labels are translation keys.
export default function SurveyDialog({ title, questions, survey, context }) {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState("idle");
  const busy = status === "sending";
  const complete = questions.every(q => Object.hasOwn(answers, q.id));

  async function submit(event) {
    event.preventDefault();
    if (!complete || busy) return;
    setStatus("sending");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/api/surveys", {
        method: "POST", credentials: "omit", signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ survey, context, answers })
      });
      if (response.status === 429) return setStatus("limited");
      if (!response.ok || !(await response.json()).ok) throw new Error();
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  return <>
    <button type="button" className="secondary" aria-haspopup="dialog"
      disabled={status === "sent"} onClick={() => setOpen(true)}>
      {t(status === "sent" ? "Thank you!" : title)}
    </button>
    <BaseDialog open={open} className="survey-dialog" title={t(title)} onClose={() => setOpen(false)}
      footer={<>
        <button type="button" className="secondary" onClick={() => setOpen(false)}>
          {t(busy || status === "sent" ? "Close" : "Cancel")}
        </button>
        {status !== "sent" && <button form={id} disabled={!complete || busy}>{t(busy ? "Sending…" : "Send")}</button>}
      </>}>
      {status === "sent" ? <p role="status">{t("We received your feedback.")}</p> :
        <form className="map-survey" id={id} onSubmit={submit}>
          {questions.map(q => <fieldset key={q.id} disabled={busy}>
            <legend>{t(q.label)}</legend>
            <div className="survey-options">
              {Object.entries(q.options).map(([value, label]) =>
                <label key={value}>
                  <input type="radio" required name={q.id} value={value}
                    checked={answers[q.id] === value}
                    onChange={() => setAnswers(prev => ({ ...prev, [q.id]: value }))} />
                  <span>{t(label)}</span>
                </label>)}
            </div>
          </fieldset>)}
          {status === "error" && <p role="alert">{t("Could not send feedback. Please try again.")}</p>}
          {status === "limited" && <p role="alert">{t("Too many attempts. Please try again later.")}</p>}
        </form>}
    </BaseDialog>
  </>;
}
