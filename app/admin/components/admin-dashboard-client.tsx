"use client";

import { useEffect, useState } from "react";
import { adminDashboard, ApiError, formatDate } from "../../../lib/api";

export default function AdminDashboardClient() {
  const [data, setData] = useState<Awaited<ReturnType<typeof adminDashboard>> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    adminDashboard(csrf).then(setData).catch((requestError: unknown) => { if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login"; else setError("The admin queue is unavailable."); });
  }, []);
  if (error) return <div className="notice" role="alert"><strong>{error}</strong><p>Sign in again or check the backend service.</p></div>;
  if (!data) return <p className="loading-state">Loading action queue…</p>;
  const cards = [["Pending requests", data.pendingRequests, "/admin/bookings"], ["Pickups today", data.pickupsDueToday, "/admin/calendar"], ["Returns today", data.returnsDueToday, "/admin/calendar"], ["Overdue rentals", data.overdueRentals, "/admin/bookings?view=rentals"], ["New inquiries", data.newInquiries, "/admin/inquiries"]] as const;
  return <><div className="admin-count-grid">{cards.map(([label, value, href]) => <a className="admin-count" href={href} key={label}><span>{label}</span><strong>{value}</strong></a>)}</div><section className="admin-section"><div className="section-heading"><div><h2>Recent booking requests</h2></div><a href="/admin/bookings">View all</a></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Reference</th><th>Customer</th><th>Dates</th><th>Status</th></tr></thead><tbody>{data.recentRequests.map((request) => <tr key={String(request.id)}><td><a href={`/admin/bookings/${String(request.id)}`}>{String(request.referenceCode)}</a></td><td>{String(request.customerName)}</td><td>{formatDate(String(request.startDate))} – {formatDate(String(request.endDate))}</td><td><span className="status-chip">{String(request.status)}</span></td></tr>)}</tbody></table></div></section></>;
}
