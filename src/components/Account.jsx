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
  const [open, setOpen] = useState(false);
  const registration = mode === "register";

  function showAccount() {
    setOpen(true);
    if (!user) auth.config().then(data => setGoogleId(data.googleClientId))
      .catch(() => setError("Sign-in is unavailable. You can still play as a guest."));
  }

  async function submit(endpoint, fields) {
    if (busy) return;
    setError("");
    try {
      await auth[endpoint](fields);
      reset();
    } catch (e) {
      setError(e instanceof TypeError ? "Request failed" : e.message);
    }
  }

  function reset() {
    setOpen(false);
    setMode("login");
    setShowPassword(false);
    setError("");
  }

  return (
    <div className="account">
      <button onClick={showAccount} disabled={busy} aria-haspopup="dialog">
        {user ? user.name : t("Log in")}
      </button>
      <BaseDialog open={open} onClose={reset} className="account-dialog" title={t(user ? "My account" : registration ? "Create account" : "Log in")}>
        {user ? (
          <>
            <strong>{user.name}</strong>
            <p>{user.email}</p>
            <button disabled={busy} onClick={() => submit("logout", {})}>{t("Log out")}</button>
          </>
        ) : open && (
          <>
            <form key={mode} onSubmit={event => {
              event.preventDefault();
              submit(mode, Object.fromEntries(new FormData(event.currentTarget)));
            }}>
              {registration && <label>{t("Nickname")}<input data-initial-focus name="name" required maxLength={40} autoComplete="nickname" /></label>}
              <label>{t("Email")}<input data-initial-focus name="email" required type="email" autoComplete="email" /></label>
              <label>{t("Password")}<input name="password" required minLength={registration ? 8 : 1}
                type={showPassword ? "text" : "password"} autoComplete={registration ? "new-password" : "current-password"} /></label>
              <label><input type="checkbox" checked={showPassword} onChange={e => setShowPassword(e.target.checked)} /> {t("Show password")}</label>
              <button disabled={busy}>{t(registration ? "Create account" : "Log in")}</button>
            </form>
            <button className="quiet" disabled={busy} onClick={() => {
              setMode(registration ? "login" : "register");
              setShowPassword(false);
              setError("");
            }}>{t(registration ? "Already registered? Log in" : "Create an account")}</button>
            {googleId && <GoogleOAuthProvider clientId={googleId}>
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
