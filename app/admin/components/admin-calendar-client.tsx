"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { adminCalendar, adminCreateAvailabilityBlock, adminDeleteAvailabilityBlock, adminEquipment, ApiError, formatDate } from "../../../lib/api";

type CalendarData = { blocks: Array<Record<string, unknown>>; rentals: Array<Record<string, unknown>> };

function monthBounds() {
  const now = new Date();
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));
  return { start: first.toISOString().slice(0, 10), end: last.toISOString().slice(0, 10) };
}

export default function AdminCalendarClient() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [events, setEvents] = useState<CalendarData>({ blocks: [], rentals: [] });
  const [equipment, setEquipment] = useState<Array<Record<string, unknown>>>([]);
  const [form, setForm] = useState({ equipmentId: "", startDate: "", endDate: "", type: "MAINTENANCE", reason: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadCalendar = useCallback(async () => {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf || !startDate || !endDate) return;
    try {
      const result = await adminCalendar(csrf, startDate, endDate);
      setEvents(result.data.data);
      setError("");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login";
      else setError(requestError instanceof ApiError ? requestError.message : "The calendar is unavailable.");
    }
  }, [startDate, endDate]);

  useEffect(() => {
    const bounds = monthBounds();
    setStartDate(bounds.start);
    setEndDate(bounds.end);
    setForm((current) => ({ ...current, startDate: bounds.start, endDate: bounds.end }));
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    adminEquipment(csrf).then((result) => {
      setEquipment(result.data);
      setForm((current) => ({ ...current, equipmentId: current.equipmentId || String(result.data[0]?.id ?? "") }));
    }).catch((requestError: unknown) => {
      if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login";
      else setError("Equipment inventory is unavailable.");
    });
  }, []);

  useEffect(() => { void loadCalendar(); }, [loadCalendar]);

  const equipmentNames = useMemo(() => new Map(equipment.map((item) => [String(item.id), String(item.name)])), [equipment]);

  async function createBlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf || !form.equipmentId) return;
    setBusy(true);
    setError("");
    try {
      await adminCreateAvailabilityBlock(csrf, form.equipmentId, { startDate: form.startDate, endDate: form.endDate, type: form.type, reason: form.reason.trim() });
      setForm((current) => ({ ...current, reason: "" }));
      await loadCalendar();
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Could not add this block.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteBlock(blockId: string) {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf || !window.confirm("Remove this availability block?")) return;
    setBusy(true);
    setError("");
    try {
      await adminDeleteAvailabilityBlock(csrf, blockId);
      await loadCalendar();
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : "Could not remove this block.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <div className="filter-bar admin-filter"><label>From<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label>To<input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label></div>
    {error ? <div className="notice" role="alert"><strong>{error}</strong></div> : null}
    <section className="detail-card block-form-card"><div className="detail-card-heading"><div><h2>Add an unavailable block</h2><p>Keep maintenance and owner holds out of customer date checks.</p></div></div><form className="field-grid two-columns" onSubmit={createBlock}><label>Equipment<select value={form.equipmentId} onChange={(event) => setForm((current) => ({ ...current, equipmentId: event.target.value }))} required><option value="">Choose equipment</option>{equipment.map((item) => <option key={String(item.id)} value={String(item.id)}>{String(item.name)}</option>)}</select></label><label>Type<select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}><option value="MAINTENANCE">Maintenance</option><option value="OWNER_BLOCK">Owner hold</option><option value="REPAIR">Repair</option><option value="OTHER">Other</option></select></label><label>From<input type="date" value={form.startDate} onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))} required /></label><label>To<input type="date" value={form.endDate} onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))} required /></label><label className="wide-field">Reason<input value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} required maxLength={240} placeholder="Sensor cleaning" /></label><div className="form-actions wide-field"><button className="button button-primary" type="submit" disabled={busy || !equipment.length}>{busy ? "Saving…" : "Add block"}</button></div></form></section>
    <div className="calendar-grid"><section className="detail-card"><h2>Confirmed rentals</h2>{events.rentals.length ? <ul className="line-list">{events.rentals.map((rental) => <li key={String(rental.id)}><span><strong>{String(rental.referenceCode)}</strong><small className="table-secondary">{String(rental.customerName)} · {formatDate(String(rental.plannedStart))} – {formatDate(String(rental.plannedEnd))}</small></span><span className="status-chip">{String(rental.status)}</span></li>)}</ul> : <p className="empty-state">No rentals in this range.</p>}</section><section className="detail-card"><h2>Manual blocks</h2>{events.blocks.length ? <ul className="line-list">{events.blocks.map((block) => <li key={String(block.id)}><span><strong>{String(block.reason)}</strong><small className="table-secondary">{equipmentNames.get(String(block.equipmentId)) ?? "Equipment"} · {formatDate(String(block.startDate))} – {formatDate(String(block.endDate))}</small></span><span className="table-actions"><span className="status-chip">{String(block.type)}</span><button className="text-button danger" type="button" disabled={busy} onClick={() => void deleteBlock(String(block.id))}>Remove</button></span></li>)}</ul> : <p className="empty-state">No blocks in this range.</p>}</section></div>
  </>;
}
