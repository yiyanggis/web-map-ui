import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../i18n.js";
import { useAuth } from "../AuthProvider.jsx";

const regions = { 1: "US / Canada", 86: "Mainland China" };

export function phoneNumber({ country, number }) {
  const entered = number.trim();
  return entered.startsWith("+") ? entered : "+" + country + entered;
}

// Phone number, plus the SMS code when the form has to prove who owns it.
export function PhoneFields({ codes, verify, onError }) {
  const { t, i18n } = useTranslation();
  const { sendCode } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const number = useRef(null);
  const country = useRef(null);
  const preferred = i18n.language === "zh-CN" ? "86" : "1";

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function send() {
    if (!number.current.reportValidity()) return;
    onError("");
    setSent(false);
    setSending(true);
    try {
      await sendCode({ phone: phoneNumber({ country: country.current.value, number: number.current.value }) });
      setSent(true);
      setWait(60);
    } catch (e) {
      onError(e instanceof TypeError ? "Request failed" : e.message);
    } finally {
      setSending(false);
    }
  }

  return <>
    <label>{t("Country or region")}
      <select ref={country} name="country" autoComplete="tel-country-code"
        defaultValue={codes.includes(preferred) ? preferred : codes[0]}>
        {codes.map(code => <option key={code} value={code}>+{code} {t(regions[code] || "")}</option>)}
      </select>
    </label>
    <label>{t("Phone number")}<input ref={number} data-initial-focus name="number" required type="tel"
      maxLength={24} autoComplete="tel-national" /></label>
    {verify && <>
      <button type="button" disabled={sending || wait > 0} onClick={send}>
        {wait ? t("Send again in {{seconds}}s", { seconds: wait }) : t("Send code")}
      </button>
      {sent && <p role="status">{t("Code sent. It works for 10 minutes.")}</p>}
      <label>{t("6-digit code")}<input name="code" required inputMode="numeric" pattern="[0-9]{6}"
        maxLength={6} autoComplete="one-time-code" /></label>
    </>}
  </>;
}
