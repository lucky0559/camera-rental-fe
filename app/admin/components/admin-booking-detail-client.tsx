"use client";

import { useCallback, useEffect, useState } from "react";
import { adminBookingDetail, adminTransition, adminUpdate, ApiError, formatDate, formatDailyRate } from "../../../lib/api";

type BookingData = Record<string, unknown>;

export default function AdminBookingDetailClient({ id }: { id: string }) {
  const [data, setData] = useState<BookingData | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    try {
      const result = await adminBookingDetail(csrf, id);
      setData(result.data);
      setError("");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login";
      else setError(requestError instanceof ApiError ? requestError.message : "This booking request is unavailable.");
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);

  async function runAction(action: string, body: Record<string, unknown> = {}) {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) return;
    setBusy(action);
    setError("");
    try {
      await adminTransition(action, csrf, body);
      await load();
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Could not update this booking.");
    } finally {
      setBusy("");
    }
  }

  async function reject() {
    const reason = window.prompt("Customer-safe reason for rejection:");
    if (reason?.trim()) await runAction(`/admin/booking-requests/${encodeURIComponent(id)}/reject`, { reason: reason.trim() });
  }

  async function adjustEstimate() {
    const adjustment = window.prompt("Adjustment in centavos (negative for a discount):", "0");
    if (adjustment === null || !/^[-+]?\d+$/.test(adjustment.trim())) return;
    const reason = window.prompt("Reason for this estimate adjustment:");
    if (reason?.trim()) {
      const csrf = sessionStorage.getItem("camera-rental-csrf");
      if (!csrf) return;
      setBusy("adjust");
      try { await adminUpdate(`/admin/booking-requests/${encodeURIComponent(id)}/estimate`, csrf, { adjustmentMinor: Number(adjustment), reason: reason.trim() }); await load(); } catch (requestError) { setError(requestError instanceof ApiError ? requestError.message : "Could not adjust this estimate."); } finally { setBusy(""); }
    }
  }

  if (error && !data) return <div className="notice" role="alert"><strong>{error}</strong><p><a href="/admin/bookings">Return to booking requests.</a></p></div>;
  if (!data) return <p className="loading-state" role="status">Loading booking request…</p>;
  const items = Array.isArray(data.items) ? data.items as Array<Record<string, unknown>> : [];
  const conflicts = Array.isArray(data.conflicts) ? data.conflicts as Array<Record<string, unknown>> : [];
  const rental = data.rental && typeof data.rental === "object" ? data.rental as Record<string, unknown> : undefined;
  const status = String(data.status);
  const rentalStatus = rental ? String(rental.status) : "";
  const actionBusy = (action: string) => busy === action;

  return <><a className="back-link" href="/admin/bookings">← All booking requests</a>{error ? <div className="notice" role="alert"><strong>{error}</strong></div> : null}<div className="detail-layout admin-detail-layout"><section className="admin-detail-main"><div className="detail-card"><div className="detail-card-heading"><div><h2>{String(data.customerName)}</h2><p>{String(data.email)} · {String(data.mobile)}</p></div><span className="status-chip">{status}</span></div><dl className="summary-list"><div><dt>Dates</dt><dd>{formatDate(String(data.startDate))} – {formatDate(String(data.endDate))}</dd></div><div><dt>Intended use</dt><dd>{String(data.intendedUse)}</dd></div><div><dt>Total</dt><dd>{formatDailyRate(Number(data.totalMinor), String(data.currency))}</dd></div><div><dt>Submitted</dt><dd>{formatDate(String(data.createdAt).slice(0, 10))}</dd></div></dl>{data.customerNote ? <div className="note-block"><strong>Customer note</strong><p>{String(data.customerNote)}</p></div> : null}{data.adminNote ? <div className="note-block"><strong>Internal note</strong><p>{String(data.adminNote)}</p></div> : null}</div><div className="detail-card"><h2>Equipment</h2><ul className="line-list">{items.map((item) => <li key={String(item.equipmentId)}><span>{String(item.equipmentName)}<small className="table-secondary">{String(item.inventoryCode)}</small></span><strong>{formatDailyRate(Number(item.lineTotalMinor), String(data.currency))}</strong></li>)}</ul></div>{conflicts.length ? <div className="detail-card conflict-card"><h2>Availability conflicts</h2><ul className="line-list">{conflicts.map((conflict) => <li key={String(conflict.equipmentId)}><span>{String(conflict.equipmentId)}</span><strong>{Array.isArray(conflict.reasons) ? (conflict.reasons as unknown[]).join(", ") : String(conflict.reasons)}</strong></li>)}</ul></div> : null}</section><aside className="detail-card admin-action-card"><h2>Actions</h2>{status === "PENDING" ? <><p>Approve only after checking the calendar. Approval creates the confirmed rental.</p><div className="form-actions"><button className="button button-primary" type="button" disabled={Boolean(busy)} onClick={() => void runAction(`/admin/booking-requests/${encodeURIComponent(id)}/approve`)}>{actionBusy(`/admin/booking-requests/${id}/approve`) ? "Approving…" : "Approve"}</button><button className="button button-secondary" type="button" disabled={Boolean(busy)} onClick={() => void reject()}>Reject</button><button className="text-button" type="button" disabled={Boolean(busy)} onClick={() => void adjustEstimate()}>{actionBusy("adjust") ? "Saving…" : "Adjust estimate"}</button></div></> : <p>This request is {status.toLowerCase()}.</p>}{["PENDING", "APPROVED"].includes(status) ? <button className="button button-secondary" type="button" disabled={Boolean(busy)} onClick={() => void runAction(`/admin/booking-requests/${encodeURIComponent(id)}/cancel`)}>Cancel request</button> : null}{rental ? <div className="action-subsection"><h3>Rental · {rentalStatus}</h3>{rentalStatus === "CONFIRMED" ? <><button className="button button-secondary" type="button" disabled={Boolean(busy)} onClick={() => void runAction(`/admin/rentals/${encodeURIComponent(String(rental.id))}/pickup`, {})}>Mark picked up</button><button className="text-button danger" type="button" disabled={Boolean(busy)} onClick={() => void runAction(`/admin/rentals/${encodeURIComponent(String(rental.id))}/cancel`, {})}>Cancel rental</button></> : null}{["PICKED_UP", "OVERDUE"].includes(rentalStatus) ? <button className="button button-secondary" type="button" disabled={Boolean(busy)} onClick={() => void runAction(`/admin/rentals/${encodeURIComponent(String(rental.id))}/return`, {})}>Mark returned</button> : null}</div> : null}</aside></div></>;
}
