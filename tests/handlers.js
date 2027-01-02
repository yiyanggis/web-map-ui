import { http, HttpResponse } from "msw";

const demo = { name: "Explorer", email: "demo@example.test" };
let signedIn = false;
export const handlers = [
  ...["login", "register", "register-phone", "reset-phone-password"].map(route => http.post("/api/auth/" + route, () => {
    signedIn = true;
    return HttpResponse.json({ user: demo });
  })),
  http.post("/api/auth/phone-code", () => HttpResponse.json({ ok: true })),
  http.post("/api/auth/logout", () => {
    signedIn = false;
    return HttpResponse.json({ ok: true });
  }),
  http.get("/api/auth/me", () => signedIn ? HttpResponse.json({ user: demo }) : new HttpResponse(null, { status: 401 })),
  http.get("/api/auth/config", () => HttpResponse.json({ googleClientId: null, phoneCallingCodes: ["1", "86"] })),
  http.post("/api/feedback", () => HttpResponse.json({ ok: true }, { status: 201 }))
];
