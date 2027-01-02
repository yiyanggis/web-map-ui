import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const AuthContext = createContext(null);

export function useAuth() {
  const session = useContext(AuthContext);
  if (!session) throw new Error("Wrap the application in AuthProvider");
  return session;
}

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

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const revision = useRef(0);
  const channel = useRef(null);
  const expiry = useRef(null);
  const submitting = useRef(false);

  const refreshSession = useCallback(async function refresh() {
    if (submitting.current) return;
    const current = ++revision.current;
    try {
      const data = await request("me");
      if (current !== revision.current) return;
      clearTimeout(expiry.current);
      setUser(data.user);
      if (data.expiresInMs > 0) {
        expiry.current = setTimeout(() => {
          setUser(null);
          refresh();
        }, data.expiresInMs);
      }
    } catch {
      // A temporary outage must not interrupt guest play.
    } finally {
      if (current === revision.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
    window.addEventListener("focus", refreshSession);
    const restore = event => { if (event.persisted) refreshSession(); };
    window.addEventListener("pageshow", restore);
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("ygis-session");
      channel.current.onmessage = refreshSession;
    }
    return () => {
      revision.current++;
      clearTimeout(expiry.current);
      channel.current?.close();
      window.removeEventListener("focus", refreshSession);
      window.removeEventListener("pageshow", restore);
    };
  }, [refreshSession]);

  async function authenticate(endpoint, fields) {
    if (submitting.current) return;
    submitting.current = true;
    revision.current++;
    setBusy(true);
    try {
      const data = await request(endpoint, fields);
      clearTimeout(expiry.current);
      setUser(data.user ?? null);
      channel.current?.postMessage("changed");
    } finally {
      submitting.current = false;
      setBusy(false);
      setLoading(false);
      refreshSession();
    }
  }

  const session = {
    user, busy, loading, isAuthenticated: Boolean(user), refreshSession,
    login: fields => authenticate("login", fields),
    register: fields => authenticate("register", fields),
    sendCode: fields => request("phone-code", fields),
    registerPhone: fields => authenticate("register-phone", fields),
    resetPhonePassword: fields => authenticate("reset-phone-password", fields),
    google: fields => authenticate("google", fields),
    logout: () => authenticate("logout", {}),
    profile: fields => authenticate("profile", fields),
    changePassword: fields => authenticate("change-password", fields),
    forgot: fields => request("forgot-password", fields),
    resetPassword: fields => authenticate("reset-password", fields),
    config: () => request("config")
  };
  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}
