"use client";

import { FormEvent, useState } from "react";
import { ApiError, createInquiry } from "../../lib/api";

export default function InquiryForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const result = await createInquiry({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        mobile: String(form.get("mobile") ?? "") || undefined,
        subject: String(form.get("subject") ?? ""),
        message: String(form.get("message") ?? ""),
        privacyAccepted: form.get("privacyAccepted") === "on",
        honeypot: String(form.get("website") ?? "")
      }, crypto.randomUUID());
      setReference(result.referenceCode);
      event.currentTarget.reset();
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "We could not send your message. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (reference) {
    return <div className="notice success-notice" role="status"><strong>Message received: {reference}</strong><p>We will reply to the email address you shared.</p><button className="button button-secondary" type="button" onClick={() => setReference("")}>Send another message</button></div>;
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      <div className="field-grid two-columns">
        <label>Name<input name="name" autoComplete="name" required maxLength={160} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>Mobile <span className="label-muted">optional</span><input name="mobile" type="tel" autoComplete="tel" maxLength={40} /></label>
        <label>Subject<input name="subject" required maxLength={200} /></label>
      </div>
      <label>Message<textarea name="message" required maxLength={4000} rows={7} /></label>
      <label className="checkbox-label"><input name="privacyAccepted" type="checkbox" required /> I have read the <a href="/privacy">privacy notice</a>.</label>
      <label className="honeypot">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send inquiry"}</button>
    </form>
  );
}
