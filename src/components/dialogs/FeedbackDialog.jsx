import { useId, useState } from "react";
import { useTranslation } from "../../i18n.js";
import { BaseDialog, MessageDialog } from "./BaseDialog.jsx";
import "../../styles/feedback.css";

export default function FeedbackDialog() {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("suggestion");
  const [status, setStatus] = useState("idle");
  const busy = status === "sending";
  const close = () => setOpen(false);

  async function submit(event) {
    event.preventDefault();
    if (busy || !message.trim()) return;
    setStatus("sending");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST", credentials: "omit", signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, message: message.trim() })
      });
      if (response.status === 429) return setStatus("limited");
      if (!response.ok || !(await response.json()).ok) throw new Error();
      setMessage("");
      setCategory("suggestion");
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  return (
    <>
      <button type="button" className="feedback-trigger" aria-haspopup="dialog"
        onClick={() => { if (!busy) setStatus("idle"); setOpen(true); }}>
        {t("Send feedback")}
      </button>
      {status === "sent" ? (
        <MessageDialog open={open} onClose={close} title={t("Thank you!")} icon="💬"
          message={t("We received your feedback.")} />
      ) : (
        <BaseDialog open={open} onClose={close} title={t("Send feedback")} icon="💬"
          footer={<>
            <button type="button" className="secondary" onClick={close}>{t(busy ? "Close" : "Cancel")}</button>
            <button form={id} disabled={busy || !message.trim()}>{t(busy ? "Sending…" : "Send")}</button>
          </>}>
          <form id={id} className="feedback-form" onSubmit={submit}>
            <label>{t("Feedback type")}
              <select disabled={busy} value={category} onChange={e => setCategory(e.target.value)}>
                <option value="suggestion">{t("Suggestion")}</option>
                <option value="bug">{t("Report a problem")}</option>
                <option value="other">{t("Other")}</option>
              </select>
            </label>
            <label>{t("Your message")}
              <textarea required maxLength={1000} rows={5} value={message} disabled={busy}
                aria-describedby={id + "-hint"} onChange={e => setMessage(e.target.value)} />
            </label>
            <small id={id + "-hint"}>{t("Leave out names, addresses and other personal details.")} ({message.length}/1000)</small>
            {status === "error" && <p role="alert">{t("Could not send feedback. Please try again.")}</p>}
            {status === "limited" && <p role="alert">{t("Too many attempts. Please try again later.")}</p>}
          </form>
        </BaseDialog>
      )}
    </>
  );
}
