"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { ApiError, checkAvailability, createBooking, formatDailyRate, getEstimate, EquipmentRecord, EstimateResponse } from "../../lib/api";

interface BookingFormProps {
  equipment: EquipmentRecord;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function BookingForm({ equipment }: BookingFormProps) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [availabilityMessage, setAvailabilityMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState<{ referenceCode: string; statusUrl: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [minDate, setMinDate] = useState("");

  useEffect(() => setMinDate(today()), []);

  const totalLabel = useMemo(() => estimate ? formatDailyRate(estimate.subtotalMinor, estimate.currency) : "—", [estimate]);

  async function quote(): Promise<boolean> {
    if (!startDate || !endDate) {
      setFormError("Choose a start and end date first.");
      return false;
    }
    setBusy(true);
    setFormError("");
    setAvailabilityMessage("");
    try {
      const availability = await checkAvailability({ equipmentIds: [equipment.id], startDate, endDate });
      if (!availability.available) {
        setEstimate(null);
        setAvailabilityMessage("This item is not available for the selected dates. Try another range.");
        return false;
      }
      setEstimate(await getEstimate({ equipmentIds: [equipment.id], startDate, endDate }));
      setAvailabilityMessage("Dates are currently available. A final confirmation comes after review.");
      return true;
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "We could not calculate a quote right now.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(null);
    const form = new FormData(event.currentTarget);
    if (!(await quote())) return;
    setBusy(true);
    setFormError("");
    try {
      const result = await createBooking({
        equipmentIds: [equipment.id],
        startDate,
        endDate,
        customerName: String(form.get("customerName") ?? ""),
        email: String(form.get("email") ?? ""),
        mobile: String(form.get("mobile") ?? ""),
        company: String(form.get("company") ?? "") || undefined,
        intendedUse: String(form.get("intendedUse") ?? ""),
        customerNote: String(form.get("customerNote") ?? "") || undefined,
        preferredPickupTime: String(form.get("preferredPickupTime") ?? "") || undefined,
        termsAccepted: form.get("termsAccepted") === "on",
        privacyAccepted: form.get("privacyAccepted") === "on",
        honeypot: String(form.get("website") ?? "")
      }, crypto.randomUUID());
      setSuccess({ referenceCode: result.referenceCode, statusUrl: result.statusUrl });
      event.currentTarget.reset();
      setEstimate(null);
      setAvailabilityMessage("");
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "We could not submit the request. Check the fields and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-stack" onSubmit={submit}>
      {success ? (
        <div className="notice success-notice" role="status">
          <strong>Request received: {success.referenceCode}</strong>
          <p>It is pending staff review. Keep this link to check its status.</p>
          <a className="button button-primary" href={success.statusUrl}>View request status</a>
        </div>
      ) : null}

      <fieldset>
        <legend>Rental dates</legend>
        <div className="field-grid two-columns">
          <label>Start date<input name="startDate" type="date" required min={minDate} value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label>
          <label>End date<input name="endDate" type="date" required min={startDate || minDate} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label>
        </div>
        <div className="quote-row"><span>Daily rate</span><strong>{formatDailyRate(equipment.dailyRateMinor, equipment.currency)}</strong></div>
        <div className="quote-row"><span>Current estimate</span><strong>{totalLabel}</strong></div>
        {availabilityMessage ? <p className="form-hint" role="status">{availabilityMessage}</p> : null}
      </fieldset>

      <fieldset>
        <legend>Your details</legend>
        <div className="field-grid two-columns">
          <label>Full name<input name="customerName" autoComplete="name" required maxLength={160} /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label>Mobile number<input name="mobile" type="tel" autoComplete="tel" required maxLength={40} /></label>
          <label>Company <span className="label-muted">optional</span><input name="company" autoComplete="organization" maxLength={160} /></label>
        </div>
        <label>What are you shooting?<textarea name="intendedUse" required maxLength={1000} rows={3} placeholder="A short project or intended-use note" /></label>
        <label>Additional message <span className="label-muted">optional</span><textarea name="customerNote" maxLength={2000} rows={3} /></label>
        <label>Preferred pickup time <span className="label-muted">optional</span><input name="preferredPickupTime" type="time" /></label>
      </fieldset>

      <fieldset>
        <legend>Consent</legend>
        <label className="checkbox-label"><input name="termsAccepted" type="checkbox" required /> I accept the <a href="/terms">rental terms</a>.</label>
        <label className="checkbox-label"><input name="privacyAccepted" type="checkbox" required /> I have read the <a href="/privacy">privacy notice</a>.</label>
        <label className="honeypot">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </fieldset>

      {formError ? <p className="form-error" role="alert">{formError}</p> : null}
      <div className="form-actions"><button className="button button-primary" type="submit" disabled={busy}>{busy ? "Checking…" : "Request this rental"}</button><span className="form-hint">Submitting sends a request, not a confirmed reservation.</span></div>
    </form>
  );
}
