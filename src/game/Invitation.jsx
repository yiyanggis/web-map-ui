import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import { BaseDialog } from "../components/dialogs/BaseDialog.jsx";
import "./invitation.css";

export function invitationUrl({ game, level, challenge }) {
  const url = new URL("https://ygismap.com/" + game + "/");
  url.searchParams.set("level", level.id);
  if (challenge) url.searchParams.set("mode", "challenge");
  return url.href;
}

export async function invitationImage({ canvas: map, attribution }, { title, round, stats, prompt, url }) {
  const card = document.createElement("canvas");
  card.width = 1280;
  const mapTop = stats ? 226 : 170;
  card.height = map.height + mapTop + 174;
  const ctx = card.getContext("2d");
  const background = ctx.createLinearGradient(0, 0, card.width, card.height);
  background.addColorStop(0, "#143869");
  background.addColorStop(1, "#075a64");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, card.width, card.height);
  function line(value, x, y, size, color, width) {
    ctx.font = "bold " + size + "px system-ui, sans-serif";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y, width);
  }
  line("YGIS   /   " + title, 46, 58, 32, "#8debdc", 1188);
  line(round, 44, 133, 62, "white", 1188);
  if (stats) line(stats, 46, 195, 38, "#ffdb74", 1188);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(40, mapTop, 1200, map.height, 28);
  ctx.clip();
  ctx.drawImage(map, 40, mapTop);
  ctx.restore();
  line(attribution, 48, card.height - 145, 20, "#daedfa", 1184);
  line(prompt, 46, card.height - 80, 48, "#ffdb74", 1188);
  line(url.replace("https://", ""), 48, card.height - 31, 31, "white", 1184);
  return new Promise((resolve, reject) => card.toBlob(blob => {
    if (!blob) return reject(new Error("PNG unavailable"));
    resolve(new File([blob], "ygis-map.png", { type: "image/png" }));
  }, "image/png"));
}

export default function Invitation({ invitation, time, misses }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState("");
  const task = useRef(null);
  const url = invitationUrl(invitation);
  const title = t(invitation.title);
  const round = t(invitation.level.name) + " · " + t(invitation.challenge ? "Challenge" : "Learning");
  const stats = t("Time") + "  " + time + "     ·     " + t("{{n}} misses", { n: misses });
  const animal = invitation.game === "animals" && invitation.title === "Animal Map";
  const landmark = invitation.game === "landmarks";
  const omitStats = animal || landmark;
  const prompt = t(animal ? "Can you beat my time in this animal knowledge game"
    : landmark ? "Can you beat my time in this landmark knowledge game" : "Can you beat my time?");
  const text = (omitStats ? [prompt, url] : [title, round, stats, prompt, url]).join("\n");

  function clear() {
    task.current?.abort();
    if (task.current?.imageUrl) URL.revokeObjectURL(task.current.imageUrl);
    task.current = null;
  }
  useEffect(() => clear, []);

  async function prepare() {
    clear();
    setOpen(true);
    setNotice("");
    setFailed(false);
    setPreview(null);
    const controller = new AbortController();
    task.current = controller;
    try {
      const frame = await invitation.mapRef.current.captureFinishedMap(controller.signal);
      const file = await invitationImage(frame, { title, round, stats: omitStats ? null : stats, prompt, url });
      if (controller.signal.aborted) return;
      controller.imageUrl = URL.createObjectURL(file);
      const data = { files:[file], title: omitStats ? prompt : title, text };
      setPreview({ src:controller.imageUrl, data });
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    }
  }

  async function share() {
    try {
      await navigator.share(preview.data);
    } catch (error) {
      if (error.name !== "AbortError") setNotice(t("Save the image and copy the link to share."));
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNotice(t("Link copied"));
    } catch {
      setNotice(t("Select the link below to copy it."));
    }
  }

  return <>
    <button className="invite-trigger" type="button" aria-haspopup="dialog" onClick={prepare}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M8 11l8-5M8 13l8 5"/><circle cx="5" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="19" cy="19" r="3"/>
      </svg>
      {t("Share")}
    </button>
    <BaseDialog open={open} className="map-invitation" title={t("Invite a friend")} dismissOnBackdrop
      onClose={() => { clear(); setOpen(false); setPreview(null); }}>
      {preview ? <img src={preview.src} alt={text} /> : failed ?
        <p role="alert">{t("Could not capture the map.")} <button onClick={prepare}>{t("Try again")}</button></p> :
        <p role="status">{t("Preparing your map…")}</p>}
      <div className="invitation-actions">
        {preview && navigator.share && navigator.canShare?.(preview.data) &&
          <button onClick={share}>{t("Share invitation")}</button>}
        {preview && <a download={preview.data.files[0].name} href={preview.src}>{t("Save image")}</a>}
        <button className="secondary" onClick={copy}>{t("Copy link")}</button>
      </div>
      <div role="status">{notice}</div>
      <input aria-label={t("Game link")} value={url} readOnly onFocus={e => e.target.select()} />
    </BaseDialog>
  </>;
}
