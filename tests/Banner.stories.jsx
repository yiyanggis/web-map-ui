import { http, HttpResponse } from "msw";
import { AuthProvider, Banner } from "../src";

export default {
  title: "Layout/Banner", component: Banner,
  decorators: [Story => <AuthProvider><Story /></AuthProvider>],
  args: { title: "Map Games", subtitle: "Explore the world" }
};
export const Guest = {};
export const SignedIn = { parameters: { msw: { handlers: [
  http.get("/api/auth/me", () => HttpResponse.json({user: {name: "Explorer", email: "demo@example.test"}})),
  http.post("/api/auth/logout", () => HttpResponse.json({ok: true}))
] } } };
