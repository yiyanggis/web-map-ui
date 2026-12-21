import { useState } from "react";
import { useTranslation } from "../i18n.js";
import panda from "web-map-assets/images/animals/panda.svg";
import penguin from "web-map-assets/images/animals/penguin.svg";
import lion from "web-map-assets/images/animals/lion.svg";
import llama from "web-map-assets/images/animals/llama.svg";
import elephant from "web-map-assets/images/animals/elephant.svg";
import bison from "web-map-assets/images/animals/bison.svg";
import camel from "web-map-assets/images/animals/camel.svg";
import kangaroo from "web-map-assets/images/animals/kangaroo.svg";

const animals = { panda, penguin, lion, llama, elephant, bison, camel, kangaroo };

export function Avatar({ user, size = 28 }) {
  const [broken, setBroken] = useState("");
  const photo = user.avatar === "google" && user.profilePicture;
  return <img className="player-avatar" width={size} height={size} alt="" referrerPolicy="no-referrer"
    src={photo && broken !== photo ? photo : animals[user.avatar] || panda}
    onError={() => setBroken(photo)} />;
}

export function AvatarPicker({ user = {} }) {
  const { t } = useTranslation();
  const choices = Object.keys(animals);
  if (user.authProvider === "google" && user.profilePicture) choices.unshift("google");
  return <fieldset className="avatar-options">
    <legend>{t("Choose an avatar")}</legend>
    {choices.map(avatar => <label key={avatar} title={t(avatar)}>
      <input type="radio" name="avatar" value={avatar} aria-label={t(avatar)}
        defaultChecked={avatar === (user.avatar || "panda")} />
      <Avatar user={{ ...user, avatar }} size={48} />
    </label>)}
  </fieldset>;
}
