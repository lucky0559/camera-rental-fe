"use client";

import { useCallback, useEffect, useState } from "react";
import { adminEmailDeliveries, adminRetryEmail, ApiError, formatDate } from "../../../lib/api";

export default function AdminNotificationsClient() {
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    try {
      setRows((await adminEmailDeliveries(csrf, status || undefined)).data);
      setError("");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login";
      else setError(requestError instanceof ApiError ? requestError.message : "Email deliveries are unavailable.");
    }
  }, [status]);

  useEffect(() => { void load(); }, [load]);

  async function retry(id: string) {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) return;
    setBusyId(id);
    try { await adminRetryEmail(csrf, id); await load(); } catch (requestError) { setError(requestError instanceof ApiError ? requestError.message : "Could not retry this delivery."); } finally { setBusyId(""); }
  }

  return <><div className="filter-bar admin-filter"><label>Status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All deliveries</option><option value="PROCESSING">Processing</option><option value="SENT">Sent</option><option value="QUEUED">Queued</option><option value="FAILED">Failed</option></select></label><button className="button button-secondary" type="button" onClick={() => void load()}>Refresh</button></div>{error ? <div className="notice" role="alert"><strong>{error}</strong></div> : null}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Template</th><th>Recipient</th><th>Status</th><th>Attempts</th><th>Created</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{rows.length ? rows.map((row) => { const id = String(row.id); const itemStatus = String(row.status); return <tr key={id}><td><strong>{String(row.templateKey)}</strong><small className="table-secondary">{String(row.entityType)} · {String(row.entityId)}</small></td><td>{String(row.recipient)}</td><td><span className="status-chip">{itemStatus}</span>{row.lastError ? <small className="table-secondary">{String(row.lastError)}</small> : null}</td><td>{String(row.attemptCount)}</td><td>{formatDate(String(row.createdAt).slice(0, 10))}</td><td>{itemStatus === "FAILED" ? <button className="text-button" type="button" disabled={busyId === id} onClick={() => void retry(id)}>{busyId === id ? "Retrying…" : "Retry"}</button> : null}</td></tr>; }) : <tr><td colSpan={6}><span className="empty-table">No email deliveries match this filter.</span></td></tr>}</tbody></table></div></>;
}
