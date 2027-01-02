import { Avatar, AvatarPicker } from "./Avatar.jsx";
import { PhoneFields, phoneNumber } from "./PhoneFields.jsx";
import { BaseDialog } from "./dialogs/BaseDialog.jsx";
import { useTranslation } from "../i18n.js";
import { useAuth } from "../AuthProvider.jsx";
import { useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import "../styles/account.css";

export default function Account() {
  const { t, i18n } = useTranslation();
  const auth = useAuth();
  const { user, busy } = auth;
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [googleId, setGoogleId] = useState(null);
  const [phoneCodes, setPhoneCodes] = useState([]);
  const [method, setMethod] = useState("email");
  const [open, setOpen] = useState(false);
  const forgot = mode === "forgot";
  const registration = mode === "register";
  const byPhone = method === "phone" && phoneCodes.length > 0;
  const phoneReset = byPhone && forgot;
  const newPassword = registration || phoneReset;

  function showAccount() {
    setOpen(true);
    if (!user) auth.config().then(data => {
      setGoogleId(data.googleClientId);
      setPhoneCodes(data.phoneCallingCodes || []);
    })
      .catch(() => setError("Sign-in is unavailable. You can still play as a guest."));
  }

  async function submit(endpoint, fields) {
    if (busy) return;
    setError("");
    try {
      if ("confirm" in fields) {
        if (fields.password !== fields.confirm) return setError("Passwords do not match");
        delete fields.confirm;
      }
      if ("number" in fields) {
        const { country, number, ...rest } = fields;
        fields = { ...rest, phone: phoneNumber({ country, number }) };
        endpoint = { register: "registerPhone", forgot: "resetPhonePassword" }[endpoint] || endpoint;
      }
      await auth[endpoint](fields);
      if (endpoint === "forgot") {
        setMode("login");
        return setError("If this email has a password account, check your inbox for a reset link.");
      }
      reset();
    } catch (e) {
      setError(e instanceof TypeError ? "Request failed" : e.message);
    }
  }

  function reset() {
    setOpen(false);
    setMode("login");
    setMethod("email");
    setShowPassword(false);
    setError("");
  }

  return (
    <div className="account">
      <button onClick={showAccount} disabled={busy} aria-haspopup="dialog">
        {user ? <><Avatar user={user} />{user.name}</> : t("Log in")}
      </button>
      <BaseDialog open={open} onClose={reset} className="account-dialog" title={t(user ? "My account" : forgot ? "Reset password" : registration ? "Create account" : "Log in")}>
        {user ? (
          <>
            <strong>{user.name}</strong>
            <p>{user.email || user.phone}</p>
            <p><a href={import.meta.env.DEV ? "http://localhost:5178/user/" : "/user/"}>{t("My profile")}</a></p>
            <button disabled={busy} onClick={() => submit("logout", {})}>{t("Log out")}</button>
          </>
        ) : open && (
          <>
            {phoneCodes.length > 0 && <div className="sign-in-methods" role="group" aria-label={t("Sign-in method")}>
              {[["email", "Email"], ["phone", "Phone"]].map(([value, label]) =>
                <button key={value} type="button" disabled={busy} aria-pressed={method === value} onClick={() => {
                  setMethod(value);
                  setError("");
                }}>{t(label)}</button>)}
            </div>}
            <form key={mode + method} onSubmit={event => {
              event.preventDefault();
              submit(mode, Object.fromEntries(new FormData(event.currentTarget)));
            }}>
              {registration && <label>{t("Nickname")}<input data-initial-focus name="name" required maxLength={40} autoComplete="nickname" /></label>}
              {byPhone ? <PhoneFields codes={phoneCodes} verify={newPassword} onError={setError} /> :
                <label>{t("Email")}<input data-initial-focus name="email" required type="email" autoComplete="email" /></label>}
              {registration && <AvatarPicker />}
              {(!forgot || phoneReset) && <>
              <label>{t(phoneReset ? "New password" : "Password")}<input name="password" required minLength={newPassword ? 8 : 1}
                type={showPassword ? "text" : "password"} autoComplete={newPassword ? "new-password" : "current-password"} /></label>
              {newPassword && <label>{t("Confirm password")}<input name="confirm" required autoComplete="new-password"
                type={showPassword ? "text" : "password"} /></label>}
              <label><input type="checkbox" checked={showPassword} onChange={e => setShowPassword(e.target.checked)} /> {t("Show password")}</label>
              </>}
              <button disabled={busy}>{t(phoneReset ? "Save password" : forgot ? "Send reset link" : registration ? "Create account" : "Log in")}</button>
            </form>
            <button className="quiet" disabled={busy} onClick={() => {
              setMode(registration || forgot ? "login" : "register");
              setShowPassword(false);
              setError("");
            }}>{t(forgot ? "Log in" : registration ? "Already registered? Log in" : "Create an account")}</button>
            {mode === "login" && <button className="quiet" onClick={() => {
              setMode("forgot");
              setShowPassword(false);
              setError("");
            }}>{t("Forgot password?")}</button>}
            {!forgot && googleId && <GoogleOAuthProvider clientId={googleId}>
              <GoogleLogin locale={i18n.language} onSuccess={({ credential }) => submit("google", { credential })}
                onError={() => setError("Google sign-in failed. Please try again.")} />
            </GoogleOAuthProvider>}
          </>
        )}
        {error && <p role="alert">{t(error)}</p>}
      </BaseDialog>
    </div>
  );
}
