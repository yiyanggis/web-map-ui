import { useEffect, useId, useState } from "react";
import { useTranslation } from "../i18n.js";
import { BaseDialog, MessageDialog } from "../components/dialogs/BaseDialog.jsx";
import PlacePicker from "./PlacePicker.jsx";
import { positionText, readPosition } from "./details.js";
import { shrinkPhoto, toBase64 } from "./shrink.js";
import "./photos.css";

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const blank = { position: "", place: "", date: "", time: "", caption: "" };

/** A button that opens a form to send a photo with its place and time. A manager checks it before it is public.
    `map` says where the photo belongs, and has to be known to web-map-api/src/routes/photos.js. */
export default function PhotoUpload({ map }) {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(blank);
  const [photo, setPhoto] = useState(null);           // { blob, url }
  const [status, setStatus] = useState("idle");       // idle, reading, unreadable, sending, sent, limited, error
  const busy = status === "sending" || status === "reading";
  const place = readPosition(fields.position);
  const close = () => setOpen(false);
  const field = name => ({ value: fields[name], disabled: status === "sending", onChange: e => setFields({ ...fields, [name]: e.target.value }) });

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  async function choose(event) {
    const [file] = event.target.files;
    event.target.value = "";                           // choosing the same file again still counts
    if (!file) return;
    setStatus("reading");
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
      setStatus("idle");
    } catch {
      setPhoto(null);
      setStatus("unreadable");
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy || !photo || !place) return;
    setStatus("sending");
    try {
      const response = await fetch("/api/photos", {
        method: "POST", credentials: "omit", signal: AbortSignal.timeout(60000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ map, ...place, takenAt: fields.date + (fields.time && "T" + fields.time),
          place: fields.place.trim(), caption: fields.caption.trim(), image: await toBase64(photo.blob) })
      });
      if (response.status === 429) return setStatus("limited");
      if (!response.ok || !(await response.json()).ok) throw new Error();
      setFields(blank);
      setPhoto(null);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return <>
    <button type="button" className="photo-trigger" aria-haspopup="dialog" onClick={() => { if (!busy) setStatus("idle"); setOpen(true); }}>
      <span aria-hidden="true">📷</span> {t("Share a photo")}</button>
    {status === "sent"
      ? <MessageDialog open={open} onClose={close} title={t("Thank you!")} icon="📷" message={t("Your photo will be on the map once it has been checked.")} />
      : <BaseDialog open={open} onClose={close} title={t("Share a photo")} icon="📷" size="large" className="photo-dialog"
        footer={<>
          <button type="button" className="secondary" onClick={close}>{t(busy ? "Close" : "Cancel")}</button>
          <button form={id} disabled={busy || !photo || !place || !fields.date}>{t(status === "sending" ? "Sending…" : "Send")}</button>
        </>}>
        <form id={id} className="photo-form" onSubmit={submit}>
          <label className="photo-choice">{t("Photo")}
            <input type="file" accept="image/*" disabled={busy} onChange={choose} />
          </label>
          {status === "reading" && <p role="status">{t("Preparing the photo…")}</p>}
          {status === "unreadable" && <p role="alert">{t("This file could not be opened. Please choose a JPEG or PNG photo.")}</p>}
          {photo && <img className="photo-preview" src={photo.url} alt={t("The photo you chose")} />}

          <fieldset>
            <legend>{t("Where was it taken?")}</legend>
            <p>{t("Zoom in and press the place on the map.")}</p>
            <PlacePicker place={place} onPick={at => setFields(now => ({ ...now, position: positionText(at) }))} />
            <div className="photo-row">
              <label>{t("Latitude, longitude")}
                <input required placeholder="45.52, -122.68" {...field("position")} aria-invalid={!!fields.position && !place} /></label>
              <label>{t("Name of the place (optional)")}<input maxLength={80} {...field("place")} /></label>
            </div>
            {fields.position && !place && <p role="alert">{t("Write two numbers, such as 45.52, -122.68.")}</p>}
          </fieldset>

          <fieldset>
            <legend>{t("When was it taken?")}</legend>
            <div className="photo-row">
              <label>{t("Date")}<input type="date" required max={today()} {...field("date")} /></label>
              <label>{t("Time of day (optional)")}<input type="time" {...field("time")} /></label>
            </div>
          </fieldset>

          <label>{t("Caption (optional)")}<textarea rows={2} maxLength={300} {...field("caption")} /></label>
          <small>{t("Send only photos that you may share. Once approved, everybody can see the photo, its place and its time.")}</small>
          {status === "error" && <p role="alert">{t("Could not send the photo. Please try again.")}</p>}
          {status === "limited" && <p role="alert">{t("Too many attempts. Please try again later.")}</p>}
        </form>
      </BaseDialog>}
  </>;
}
