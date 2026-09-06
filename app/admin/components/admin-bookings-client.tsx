"use client";

import { useCallback, useEffect, useState } from "react";
import { adminBookings, adminTransition, ApiError, formatDate, formatDailyRate } from "../../../lib/api";

export default function AdminBookingsClient() {
  const [status, setStatus] = useState("PENDING");
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const load = useCallback(async () => {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    try { setRows((await adminBookings(csrf, status || undefined)).data); setError(""); } catch (requestError) { if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login"; else setError("Booking requests are unavailable."); }
  }, [status]);
  useEffect(() => { void load(); }, [load]);
  async function approve(id: string) { const csrf = sessionStorage.getItem("camera-rental-csrf"); if (!csrf) return; setBusyId(id); try { await adminTransition(`/admin/booking-requests/${id}/approve`, csrf); await load(); } catch (requestError) { setError(requestError instanceof ApiError ? requestError.message : "Could not approve this request."); } finally { setBusyId(""); } }
  async function reject(id: string) { const csrf = sessionStorage.getItem("camera-rental-csrf"); if (!csrf) return; const reason = window.prompt("Customer-safe reason for rejection:"); if (!reason) return; setBusyId(id); try { await adminTransition(`/admin/booking-requests/${id}/reject`, csrf, { reason }); await load(); } catch (requestError) { setError(requestError instanceof ApiError ? requestError.message : "Could not reject this request."); } finally { setBusyId(""); } }
  return <><div className="filter-bar admin-filter"><label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="CANCELLED">Cancelled</option><option value="">All</option></select></label><button className="button button-secondary" type="button" onClick={() => void load()}>Refresh</button></div>{error ? <div className="notice" role="alert"><strong>{error}</strong></div> : null}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference</th><th>Customer</th><th>Dates</th><th>Total</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{rows.length ? rows.map((row) => { const id = String(row.id); const rowStatus = String(row.status); return <tr key={id}><td><a href={`/admin/bookings/${id}`}>{String(row.referenceCode)}</a></td><td><strong>{String(row.customerName)}</strong><small className="table-secondary">{String(row.email)}</small></td><td>{formatDate(String(row.startDate))} – {formatDate(String(row.endDate))}</td><td>{formatDailyRate(Number(row.totalMinor), String(row.currency))}</td><td><span className="status-chip">{rowStatus}</span></td><td className="table-actions">{rowStatus === "PENDING" ? <><button className="text-button" type="button" disabled={busyId === id} onClick={() => void approve(id)}>Approve</button><button className="text-button danger" type="button" disabled={busyId === id} onClick={() => void reject(id)}>Reject</button></> : null}</td></tr>; }) : <tr><td colSpan={6}><span className="empty-table">No requests in this view.</span></td></tr>}</tbody></table></div></>;
}
