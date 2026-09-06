"use client";

import { useState } from "react";
import { adminLogout, ApiError } from "../../../lib/api";

export default function AdminLogoutButton() {
  const [busy, setBusy] = useState(false);
  async function logout() {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    setBusy(true);
    try {
      await adminLogout(csrf);
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) return;
    } finally {
      sessionStorage.removeItem("camera-rental-csrf");
      window.location.href = "/admin/login";
    }
  }
  return <button className="text-button admin-logout" type="button" onClick={() => void logout()} disabled={busy}>{busy ? "Signing out…" : "Sign out"}</button>;
}
