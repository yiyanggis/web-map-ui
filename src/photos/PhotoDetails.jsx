import { useTranslation } from "../i18n.js";
import { photoUrl, takenText } from "./details.js";
import "./photos.css";

/** A photo with its caption, place and time. */
export default function PhotoDetails({ photo }) {
  const { t, i18n } = useTranslation();
  const words = photo.caption || photo.place || t("Photo");
  return <figure className="photo-details">
    <img src={photoUrl(photo)} alt={words} />
    <figcaption>
      {photo.caption && <strong>{photo.caption}</strong>}
      <span>{photo.place && photo.place + " · "}<time dateTime={photo.takenAt}>{takenText(photo, i18n.language)}</time></span>
    </figcaption>
  </figure>;
}
