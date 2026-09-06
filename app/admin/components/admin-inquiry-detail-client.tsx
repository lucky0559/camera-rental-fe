"use client";

import { useEffect, useState } from "react";
import { adminInquiryDetail, adminUpdate, ApiError } from "../../../lib/api";

export default function AdminInquiryDetailClient({ id }: { id: string }) {
  const [data, setData] = useState<Record<string, unknown> | null>(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { const csrf = sessionStorage.getItem("camera-rental-csrf"); if (!csrf) { window.location.href = "/admin/login"; return; } adminInquiryDetail(csrf, id).then((result) => setData(result.data)).catch((requestError: unknown) => { if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login"; else setError("This inquiry is unavailable."); }); }, [id]);
  async function resolve() { const csrf = sessionStorage.getItem("camera-rental-csrf"); if (!csrf || !data) return; setBusy(true); try { const result = await adminUpdate(`/admin/inquiries/${id}`, csrf, { status: "RESOLVED", version: Number(data.version) }); setData(result.data); } catch (requestError) { setError(requestError instanceof ApiError ? requestError.message : "Could not resolve this inquiry."); } finally { setBusy(false); } }
  if (error) return <div className="notice" role="alert"><strong>{error}</strong></div>; if (!data) return <p className="loading-state">Loading inquiry…</p>;
  return <><a className="back-link" href="/admin/inquiries">← All inquiries</a><section className="detail-card inquiry-detail"><div className="detail-card-heading"><div><h2>{String(data.subject)}</h2><p>{String(data.name)} · {String(data.email)}{data.mobile ? ` · ${String(data.mobile)}` : ""}</p></div><span className="status-chip">{String(data.status)}</span></div><p className="inquiry-message">{String(data.message)}</p>{String(data.status) !== "RESOLVED" ? <button className="button button-primary" type="button" disabled={busy} onClick={() => void resolve()}>Mark resolved</button> : null}</section></>;
}
