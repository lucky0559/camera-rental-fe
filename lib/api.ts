import type { components } from "./generated-api";

export interface EquipmentImageRecord { id: string; storageKey: string; altText: string; sortOrder: number; isCover: boolean; url: string; }

export type EquipmentRecord = components["schemas"]["Equipment"] & {
  depositMinor?: number;
  specifications?: Record<string, string>;
  includedItems?: string[];
  images?: EquipmentImageRecord[];
};

type EquipmentListResponse = components["schemas"]["EquipmentListResponse"] & { data: EquipmentRecord[] };
type HealthResponse = components["schemas"]["LivenessResponse"];

export interface EstimateLineItem {
  equipmentId: string;
  name: string;
  dailyRateMinor: number;
  chargeableDays: number;
  lineTotalMinor: number;
}

export interface EstimateResponse {
  startDate: string;
  endDate: string;
  chargeableDays: number;
  lineItems: EstimateLineItem[];
  subtotalMinor: number;
  currency: string;
}

export interface AvailabilityResponse {
  startDate: string;
  endDate: string;
  chargeableDays: number;
  data: Array<{ equipmentId: string; slug: string; name: string; available: boolean; reasons: string[] }>;
  available: boolean;
}

export interface BookingStatus {
  referenceCode: string;
  status: string;
  customerName: string;
  startDate: string;
  endDate: string;
  items: Array<{ equipmentId: string; name: string; dailyRateMinor: number; lineTotalMinor: number }>;
  subtotalMinor: number;
  adjustmentMinor: number;
  totalMinor: number;
  currency: string;
  decisionReason?: string;
  expiresAt: string;
  rentalStatus?: string;
}

export interface BookingCreateResult extends BookingStatus {
  statusToken: string;
  statusUrl: string;
}

export interface ApiErrorPayload {
  error?: { code?: string; message?: string | string[]; fields?: Record<string, unknown>; requestId?: string };
}

export class ApiError extends Error {
  readonly status: number;
  readonly payload?: ApiErrorPayload;

  constructor(status: number, payload?: ApiErrorPayload) {
    const message = payload?.error?.message;
    super(Array.isArray(message) ? message.join("; ") : message ?? `API returned ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

async function getJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...(init.headers ?? {}) },
    credentials: "include",
    cache: "no-store"
  });
  if (!response.ok) {
    let payload: ApiErrorPayload | undefined;
    try { payload = await response.json() as ApiErrorPayload; } catch { /* empty error body */ }
    throw new ApiError(response.status, payload);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function queryString(values: Record<string, string | undefined>): string {
  const query = Object.entries(values).filter(([, value]) => value).map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value as string)}`);
  return query.length ? `?${query.join("&")}` : "";
}

export async function getEquipment(filters: { category?: string; search?: string; featured?: boolean } = {}): Promise<{ items: EquipmentRecord[]; error?: string }> {
  try {
    const response = await getJson<EquipmentListResponse>(`/equipment${queryString({ ...filters, featured: filters.featured === undefined ? undefined : String(filters.featured) })}`);
    return { items: response.data };
  } catch {
    return { items: [], error: "The catalog service is not reachable right now." };
  }
}

export async function getEquipmentBySlug(slug: string): Promise<EquipmentRecord> {
  const response = await getJson<{ data: EquipmentRecord }>(`/equipment/${encodeURIComponent(slug)}`);
  return response.data;
}

export async function getHealth(): Promise<{ online: boolean }> {
  try {
    await getJson<HealthResponse>("/health");
    return { online: true };
  } catch {
    return { online: false };
  }
}

export async function getPublicSettings() {
  const response = await getJson<{ data: { currency: string; contactEmail: string; termsVersion: string; termsUrl: string; privacyUrl: string; minRentalDays: number; maxAdvanceDays: number; bookingLeadDays: number } }>("/public-settings");
  return response.data;
}

export async function getEstimate(input: { equipmentIds: string[]; startDate: string; endDate: string }) {
  const response = await getJson<{ data: EstimateResponse }>("/estimates", { method: "POST", body: JSON.stringify(input) });
  return response.data;
}

export async function checkAvailability(input: { equipmentIds: string[]; startDate: string; endDate: string }) {
  const response = await getJson<{ data: AvailabilityResponse }>("/availability/check", { method: "POST", body: JSON.stringify(input) });
  return response.data;
}

export async function createBooking(input: Record<string, unknown>, idempotencyKey: string): Promise<BookingCreateResult> {
  const response = await getJson<{ data: BookingCreateResult }>("/booking-requests", { method: "POST", headers: { "Idempotency-Key": idempotencyKey }, body: JSON.stringify(input) });
  return response.data;
}

export async function getBookingStatus(token: string): Promise<BookingStatus> {
  const response = await getJson<{ data: BookingStatus }>(`/booking-status/${encodeURIComponent(token)}`);
  return response.data;
}

export async function createInquiry(input: Record<string, unknown>, idempotencyKey: string) {
  const response = await getJson<{ data: { referenceCode: string; status: string } }>("/inquiries", { method: "POST", headers: { "Idempotency-Key": idempotencyKey }, body: JSON.stringify(input) });
  return response.data;
}

export interface AdminUser { id: string; email: string; role: "ADMIN"; }
export interface AdminSession { user: AdminUser; csrfToken: string; expiresAt: string; }

export async function adminLogin(email: string, password: string): Promise<AdminSession> {
  const response = await getJson<{ data: AdminSession }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  return response.data;
}

export async function adminDashboard(csrfToken: string) {
  const response = await getJson<{ data: { pendingRequests: number; pickupsDueToday: number; returnsDueToday: number; overdueRentals: number; newInquiries: number; recentRequests: Array<Record<string, unknown>> } }>("/admin", { headers: { "x-csrf-token": csrfToken } });
  return response.data;
}

export async function adminBookings(csrfToken: string, status?: string) {
  const response = await getJson<{ data: Array<Record<string, unknown>>; meta: { count: number } }>(`/admin/booking-requests${queryString({ status })}`, { headers: { "x-csrf-token": csrfToken } });
  return response;
}

export async function adminBookingDetail(csrfToken: string, id: string) {
  return adminJson<{ data: Record<string, unknown> }>(`/admin/booking-requests/${encodeURIComponent(id)}`, csrfToken);
}

export async function adminEquipment(csrfToken: string) {
  const response = await getJson<{ data: Array<Record<string, unknown>>; meta: { count: number } }>("/admin/equipment", { headers: { "x-csrf-token": csrfToken } });
  return response;
}

export async function adminEquipmentDetail(csrfToken: string, id: string) {
  return adminJson<{ data: EquipmentRecord }>(`/admin/equipment/${encodeURIComponent(id)}`, csrfToken);
}

export interface PresignedImageUpload {
  uploadId: string;
  storageKey: string;
  uploadUrl: string;
  expiresInSeconds: number;
  contentType: string;
  uploadMethod?: "PUT" | "POST";
  uploadFields?: Record<string, string>;
}

export async function adminPresignImage(csrfToken: string, equipmentId: string, contentType: string): Promise<PresignedImageUpload> {
  const response = await adminJson<{ data: PresignedImageUpload }>(`/admin/equipment/${encodeURIComponent(equipmentId)}/images/presign`, csrfToken, { method: "POST", body: JSON.stringify({ contentType }) });
  return response.data;
}

export async function adminUploadImage(csrfToken: string, upload: PresignedImageUpload, file: File): Promise<void> {
  if (upload.uploadMethod === "POST") {
    const form = new FormData();
    for (const [name, value] of Object.entries(upload.uploadFields ?? {})) form.append(name, value);
    form.append("file", file);
    const response = await fetch(upload.uploadUrl, { method: "POST", body: form, credentials: "omit" });
    if (!response.ok) {
      let message = `Image upload failed (${response.status}).`;
      try {
        const payload = await response.json() as { error?: { message?: string } };
        if (payload.error?.message) message = payload.error.message;
      } catch { /* empty error body */ }
      throw new ApiError(response.status, { error: { message } });
    }
    let payload: { public_id?: string };
    try {
      payload = await response.json() as { public_id?: string };
    } catch {
      throw new ApiError(502, { error: { message: "The storage provider returned an invalid upload response." } });
    }
    if (payload.public_id !== upload.storageKey) {
      throw new ApiError(502, { error: { message: "The storage provider returned an unexpected image key." } });
    }
    return;
  }
  const uploadOrigin = new URL(upload.uploadUrl, window.location.origin).origin;
  const apiOrigin = new URL(apiBaseUrl).origin;
  const sameOrigin = uploadOrigin === apiOrigin;
  const response = await fetch(upload.uploadUrl, {
    method: "PUT",
    headers: { "content-type": file.type, ...(sameOrigin ? { "x-csrf-token": csrfToken } : {}) },
    credentials: sameOrigin ? "include" : "omit",
    body: file
  });
  if (!response.ok) {
    let payload: ApiErrorPayload | undefined;
    try { payload = await response.json() as ApiErrorPayload; } catch { /* empty error body */ }
    throw new ApiError(response.status, payload);
  }
}

export async function adminRegisterImage(csrfToken: string, equipmentId: string, body: { storageKey: string; altText: string; isCover?: boolean; sortOrder?: number }): Promise<{ data: EquipmentImageRecord }> {
  return adminJson<{ data: EquipmentImageRecord }>(`/admin/equipment/${encodeURIComponent(equipmentId)}/images`, csrfToken, { method: "POST", body: JSON.stringify(body) });
}

export async function adminDeleteImage(csrfToken: string, equipmentId: string, imageId: string): Promise<void> {
  await adminJson<void>(`/admin/equipment/${encodeURIComponent(equipmentId)}/images/${encodeURIComponent(imageId)}`, csrfToken, { method: "DELETE" });
}

async function adminJson<T>(path: string, csrfToken: string, init: RequestInit = {}): Promise<T> {
  return getJson<T>(path, { ...init, headers: { "x-csrf-token": csrfToken, ...(init.headers ?? {}) } });
}

export async function adminLogout(csrfToken: string): Promise<void> {
  await adminJson<void>("/auth/logout", csrfToken, { method: "POST" });
}

export async function adminRentals(csrfToken: string, status?: string) {
  return adminJson<{ data: Array<Record<string, unknown>>; meta: { count: number } }>(`/admin/rentals${queryString({ status })}`, csrfToken);
}

export async function adminInquiries(csrfToken: string, status?: string) {
  return adminJson<{ data: Array<Record<string, unknown>>; meta: { count: number } }>(`/admin/inquiries${queryString({ status })}`, csrfToken);
}

export async function adminEmailDeliveries(csrfToken: string, status?: string) {
  return adminJson<{ data: Array<Record<string, unknown>>; meta: { count: number } }>(`/admin/email-deliveries${queryString({ status })}`, csrfToken);
}

export async function adminRetryEmail(csrfToken: string, id: string) {
  return adminTransition(`/admin/email-deliveries/${encodeURIComponent(id)}/retry`, csrfToken);
}

export async function adminInquiryDetail(csrfToken: string, id: string) {
  return adminJson<{ data: Record<string, unknown> }>(`/admin/inquiries/${encodeURIComponent(id)}`, csrfToken);
}

export async function adminCalendar(csrfToken: string, startDate: string, endDate: string) {
  return adminJson<{ data: { startDate: string; endDate: string; data: { blocks: Array<Record<string, unknown>>; rentals: Array<Record<string, unknown>> } } }>(`/admin/calendar${queryString({ startDate, endDate })}`, csrfToken);
}

export async function adminCreateAvailabilityBlock(csrfToken: string, equipmentId: string, body: Record<string, unknown>) {
  return adminTransition(`/admin/equipment/${encodeURIComponent(equipmentId)}/blocks`, csrfToken, body);
}

export async function adminDeleteAvailabilityBlock(csrfToken: string, blockId: string) {
  await adminJson<void>(`/admin/availability-blocks/${encodeURIComponent(blockId)}`, csrfToken, { method: "DELETE" });
}

export async function adminSettings(csrfToken: string) {
  return adminJson<{ data: Record<string, unknown> }>("/admin/settings", csrfToken);
}

export interface AdminUserRecord {
  id: string;
  email: string;
  status: "ACTIVE" | "SUSPENDED";
}

export async function adminUsers(csrfToken: string) {
  return adminJson<{ data: AdminUserRecord[] }>("/admin/users", csrfToken);
}

export async function adminCreateUser(csrfToken: string, body: { email: string; password: string }) {
  return adminJson<{ data: AdminUserRecord }>("/admin/users", csrfToken, { method: "POST", body: JSON.stringify(body) });
}

export async function adminUpdateUser(csrfToken: string, id: string, body: { email?: string; status?: "ACTIVE" | "SUSPENDED"; password?: string }) {
  return adminJson<{ data: AdminUserRecord }>(`/admin/users/${encodeURIComponent(id)}`, csrfToken, { method: "PATCH", body: JSON.stringify(body) });
}

export async function adminTransition(path: string, csrfToken: string, body: Record<string, unknown> = {}) {
  return adminJson<{ data: Record<string, unknown> }>(path, csrfToken, { method: "POST", headers: { "Idempotency-Key": crypto.randomUUID() }, body: JSON.stringify(body) });
}

export async function adminUpdate(path: string, csrfToken: string, body: Record<string, unknown>) {
  return adminJson<{ data: Record<string, unknown> }>(path, csrfToken, { method: "PATCH", body: JSON.stringify(body) });
}

export function formatDailyRate(amountMinor: number, currency: string): string {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency, maximumFractionDigits: 0 }).format(amountMinor / 100);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00.000Z`));
}
