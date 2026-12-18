import { useTranslation } from "../i18n.js";
import { useEffect, useRef, useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import "../styles/account.css";

async function request(endpoint, body) {
  const response = await fetch("/api/auth/" + endpoint, {
    method: body ? "POST" : "GET",
    credentials: "same-origin",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  if (response.status === 401 && endpoint === "me") return { user: null };
  const result = await response.json().catch(() => null);
  if (!result || !response.ok) {
    throw new Error(result?.message || "Sign-in is unavailable. You can still play as a guest.");
  }
  return result;
}

export default function Account() {
  const { t, i18n } = useTranslation();
  const dialog = useRef(null);
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [googleId, setGoogleId] = useState(null);
  const [open, setOpen] = useState(false);
  const registration = mode === "register";

  useEffect(() => {
    if (busy) return;
    let latest = 0;
    function refresh() {
      const id = ++latest;
      request("me").then(data => {
        if (id === latest) setUser(data.user);
      }).catch(() => {});
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => {
      latest++;
      window.removeEventListener("focus", refresh);
    };
  }, [busy]);

  function showAccount() {
    setOpen(true);
    dialog.current.showModal();
    if (!user) request("config").then(data => setGoogleId(data.googleClientId))
      .catch(() => setError("Sign-in is unavailable. You can still play as a guest."));
  }

  async function submit(endpoint, fields) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const data = await request(endpoint, fields);
      setUser(data.user ?? null);
      dialog.current.close();
    } catch (e) {
      setError(e instanceof TypeError ? "Request failed" : e.message);
    } finally {
      setBusy(false);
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
      <dialog ref={dialog} aria-labelledby="account-title" onClose={reset}>
        <button className="quiet close" aria-label={t("Close")} onClick={() => dialog.current.close()}>&times;</button>
        <h2 id="account-title">{t(user ? "My account" : registration ? "Create account" : "Log in")}</h2>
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
              {registration && <label>{t("Nickname")}<input name="name" required maxLength={40} autoComplete="nickname" /></label>}
              <label>{t("Email")}<input name="email" required type="email" autoComplete="email" /></label>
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
      </dialog>
    </div>
  );
}
