"use client";

import { FormEvent, useState } from "react";
import { adminLogin, ApiError } from "../../../lib/api";

export default function AdminLoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const session = await adminLogin(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
      sessionStorage.setItem("camera-rental-csrf", session.csrfToken);
      window.location.href = "/admin";
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  return <form className="form-stack login-form" onSubmit={submit}><label>Email<input name="email" type="email" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label>{error ? <p className="form-error" role="alert">{error}</p> : null}<button className="button button-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button><p className="form-hint">Use the configured ADMIN_EMAIL and ADMIN_PASSWORD values.</p></form>;
}
