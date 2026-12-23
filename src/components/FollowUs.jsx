import { useTranslation } from "../i18n.js";

import { socialProfiles } from "../socialProfiles.js";

const networks = [
  { name: "X", icon:
    <path d="M18.9 2H22l-7.15 8.18L23.25 22h-6.6l-5.17-7.1L5.26 22H2.14l7.88-9L1.96 2H8.7l4.67 6.35ZM17.6 20h2L7.62 3.9H5.48Z" /> },
  { name: "Facebook", icon:
    <path d="M24 12a12 12 0 1 0-13.88 11.85V15.5H7.08V12h3.04V9.34c0-3 1.8-4.66 4.54-4.66 1.31 0 2.68.24 2.68.24v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.5h-2.79v8.35A12 12 0 0 0 24 12Z" /> }
];

export default function FollowUs({ profiles = socialProfiles }) {
  const { t } = useTranslation();
  return <div className="footer-social">
    <span>{t("Follow us")}</span>
    {networks.map(({name, icon}) => {
      const url = profiles[name]?.trim();
      const graphic = <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">{icon}</svg>;
      if (!url?.startsWith("https://")) {
        const pending = t("{{network}} · Coming soon", { network: name });
        return <span key={name} role="img" className="profile-pending" title={pending} aria-label={pending}>{graphic}</span>;
      }
      const label = t("Follow us on {{network}}", { network: name });
      return <a key={name} href={url} title={label} aria-label={label}
        target="_blank" rel="noopener noreferrer">{graphic}</a>;
    })}
  </div>;
}
