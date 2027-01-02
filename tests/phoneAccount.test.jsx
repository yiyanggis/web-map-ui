import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { AuthProvider } from "../src";
import Account from "../src/components/Account";
import { server } from "./setup";

const capture = (route, seen, reply = { user: { name: "Fox", phone: "+14155552671" } }, status = 200) =>
  http.post("/api/auth/" + route, async ({ request }) => {
    seen.push(await request.json());
    return HttpResponse.json(reply, { status });
  });

async function openDialog() {
  const user = userEvent.setup();
  render(<AuthProvider><Account /></AuthProvider>);
  await user.click(await screen.findByRole("button", { name: "Log in" }));
  return user;
}

test("registers with a phone number and an SMS code", async () => {
  const codes = [], accounts = [];
  server.use(capture("phone-code", codes, { ok: true }), capture("register-phone", accounts));
  const user = await openDialog();
  await user.click(screen.getByRole("button", { name: "Create an account" }));
  await user.click(await screen.findByRole("button", { name: "Phone" }));
  await user.type(screen.getByLabelText("Nickname"), "Fox");
  await user.type(screen.getByLabelText("Phone number"), "4155552671");
  await user.click(screen.getByRole("button", { name: "Send code" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Code sent");
  expect(screen.getByRole("button", { name: /Send again in/ })).toBeDisabled();
  expect(codes).toEqual([{ phone: "+14155552671" }]);
  await user.type(screen.getByLabelText("6-digit code"), "123456");
  await user.type(screen.getByLabelText("Password"), "test-pass");
  await user.type(screen.getByLabelText("Confirm password"), "test-pass");
  await user.click(screen.getByRole("button", { name: "Create account" }));
  await expect.poll(() => accounts).toEqual([
    { name: "Fox", phone: "+14155552671", code: "123456", avatar: "panda", password: "test-pass" }
  ]);
});

test("logs in and resets a password by phone", async () => {
  const logins = [], resets = [];
  server.use(
    capture("login", logins, { message: "Invalid phone number or password" }, 401),
    capture("reset-phone-password", resets)
  );
  const user = await openDialog();
  await user.click(await screen.findByRole("button", { name: "Phone" }));
  expect(screen.queryByLabelText("6-digit code")).toBeNull();
  await user.selectOptions(screen.getByLabelText("Country or region"), "86");
  await user.type(screen.getByLabelText("Phone number"), "13800138000");
  await user.type(screen.getByLabelText("Password"), "wrong");
  await user.click(screen.getAllByRole("button", { name: "Log in" }).at(-1));
  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid phone number or password");
  expect(logins).toEqual([{ phone: "+8613800138000", password: "wrong" }]);
  await user.click(screen.getByRole("button", { name: "Forgot password?" }));
  await user.type(screen.getByLabelText("Phone number"), "+86 13800138000");
  await user.type(screen.getByLabelText("6-digit code"), "123456");
  await user.type(screen.getByLabelText("New password"), "next-pass");
  await user.type(screen.getByLabelText("Confirm password"), "next-pass");
  await user.click(screen.getByRole("button", { name: "Save password" }));
  await expect.poll(() => resets).toEqual([{ phone: "+86 13800138000", code: "123456", password: "next-pass" }]);
});

test("hides phone sign-in when the server has no SMS sender", async () => {
  let asked = false;
  server.use(http.get("/api/auth/config", () => {
    asked = true;
    return HttpResponse.json({ googleClientId: null });
  }));
  await openDialog();
  await expect.poll(() => asked).toBe(true);
  expect(screen.queryByRole("button", { name: "Phone" })).toBeNull();
  expect(screen.getByLabelText("Email")).toBeVisible();
});
