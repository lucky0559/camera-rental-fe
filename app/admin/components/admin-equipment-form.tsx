"use client";

import { FormEvent, useState } from "react";
import { ApiError, apiBaseUrl } from "../../../lib/api";

type EquipmentFormData = {
  slug?: string;
  name?: string;
  brand?: string;
  model?: string;
  category?: string;
  description?: string;
  dailyRateMinor?: number;
  depositMinor?: number;
  inventoryCode?: string;
  serialNumber?: string;
  condition?: string;
  includedItems?: string[];
  specifications?: Record<string, string>;
  isFeatured?: boolean;
  version?: number;
};

function specificationLines(specifications?: Record<string, string>): string {
  return Object.entries(specifications ?? {}).map(([key, value]) => `${key}: ${value}`).join("\n");
}

export default function AdminEquipmentForm({ equipmentId, initial }: { equipmentId?: string; initial?: EquipmentFormData } = {}) {
  const editing = Boolean(equipmentId);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    setBusy(true);
    setError("");
    setSaved("");
    const form = new FormData(formElement);
    const specifications = String(form.get("specifications") ?? "")
      .split("\n")
      .map((line) => line.split(":"))
      .filter(([key, value]) => key?.trim() && value?.trim())
      .map(([key, value]) => ({ key: key.trim(), value: value.trim() }));
    const payload: Record<string, unknown> = {
      slug: String(form.get("slug") ?? "").trim(),
      name: String(form.get("name") ?? "").trim(),
      brand: String(form.get("brand") ?? "").trim(),
      model: String(form.get("model") ?? "").trim(),
      category: String(form.get("category") ?? "camera"),
      description: String(form.get("description") ?? "").trim(),
      dailyRateMinor: Number(form.get("dailyRateMinor")),
      depositMinor: Number(form.get("depositMinor") || 0),
      inventoryCode: String(form.get("inventoryCode") ?? "").trim(),
      serialNumber: String(form.get("serialNumber") ?? "").trim() || undefined,
      condition: String(form.get("condition") ?? "").trim() || undefined,
      includedItems: String(form.get("includedItems") ?? "").split("\n").map((item) => item.trim()).filter(Boolean),
      specifications,
      isFeatured: form.get("isFeatured") === "on"
    };
    if (editing && initial?.version) payload.version = initial.version;
    try {
      const response = await fetch(`${apiBaseUrl}${editing ? `/admin/equipment/${encodeURIComponent(equipmentId as string)}` : "/admin/equipment"}`, {
        method: editing ? "PATCH" : "POST",
        credentials: "include",
        headers: { "content-type": "application/json", "x-csrf-token": csrf },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new ApiError(response.status, await response.json());
      const result = await response.json() as { data: { name: string } };
      setSaved(result.data.name);
      if (!editing) formElement.reset();
    } catch (requestError) {
      setError(requestError instanceof ApiError ? requestError.message : `Could not ${editing ? "update" : "create"} this item.`);
    } finally {
      setBusy(false);
    }
  }

  return <form className="form-stack" onSubmit={submit}>
    {saved ? <div className="notice success-notice" role="status"><strong>{saved} was {editing ? "updated" : "added as a draft"}.</strong><p>{editing ? "The latest catalog details are saved." : "Publish it after its details and photos are ready."}</p><a href="/admin/equipment">Back to equipment</a></div> : null}
    <div className="field-grid two-columns">
      <label>Name<input name="name" required maxLength={160} defaultValue={initial?.name} /></label>
      <label>Slug<input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="sony-a7-iv" defaultValue={initial?.slug} /></label>
      <label>Brand<input name="brand" required maxLength={80} defaultValue={initial?.brand} /></label>
      <label>Model<input name="model" required maxLength={120} defaultValue={initial?.model} /></label>
      <label>Category<select name="category" defaultValue={initial?.category ?? "camera"}><option value="camera">Camera</option><option value="lens">Lens</option><option value="audio">Audio</option><option value="lighting">Lighting</option></select></label>
      <label>Inventory code<input name="inventoryCode" required maxLength={80} defaultValue={initial?.inventoryCode} /></label>
      <label>Daily rate (centavos)<input name="dailyRateMinor" type="number" min="0" required defaultValue={initial?.dailyRateMinor} /></label>
      <label>Deposit (centavos)<input name="depositMinor" type="number" min="0" defaultValue={initial?.depositMinor ?? 0} /></label>
      <label>Serial number <span className="label-muted">optional</span><input name="serialNumber" defaultValue={initial?.serialNumber} /></label>
      <label>Condition<input name="condition" defaultValue={initial?.condition ?? "Good"} /></label>
    </div>
    <label>Description<textarea name="description" required maxLength={2000} rows={4} defaultValue={initial?.description} /></label>
    <label>Included items <span className="label-muted">one per line</span><textarea name="includedItems" rows={4} defaultValue={initial?.includedItems?.join("\n")} /></label>
    <label>Specifications <span className="label-muted">key: value, one per line</span><textarea name="specifications" rows={4} defaultValue={specificationLines(initial?.specifications)} /></label>
    <label className="checkbox-label"><input name="isFeatured" type="checkbox" defaultChecked={initial?.isFeatured} /> Feature this item on the public catalog</label>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    <div className="form-actions"><button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Save draft"}</button><a className="button button-secondary" href="/admin/equipment">Cancel</a></div>
  </form>;
}
