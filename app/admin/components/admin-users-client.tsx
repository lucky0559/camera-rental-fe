"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminCreateUser, adminUpdateUser, adminUsers, AdminUserRecord, ApiError } from "../../../lib/api";

function redirectIfUnauthorized(error: unknown): boolean {
  if (error instanceof ApiError && error.status === 401) {
    window.location.href = "/admin/login";
    return true;
  }
  return false;
}

export default function AdminUsersClient() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) {
      window.location.href = "/admin/login";
      return;
    }
    adminUsers(csrf)
      .then((result) => setUsers(result.data))
      .catch((requestError: unknown) => {
        if (!redirectIfUnauthorized(requestError)) setError("Admin users are unavailable.");
      })
      .finally(() => setLoading(false));
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await adminCreateUser(csrf, { email: String(form.get("email")), password: String(form.get("password")) });
      setUsers((current) => [...current, result.data].sort((left, right) => left.email.localeCompare(right.email)));
      formElement.reset();
      setMessage("Admin user created.");
    } catch (requestError: unknown) {
      if (!redirectIfUnauthorized(requestError)) setError(requestError instanceof ApiError ? requestError.message : "Could not create the admin user.");
    } finally {
      setBusy(false);
    }
  }

  async function update(event: FormEvent<HTMLFormElement>, user: AdminUserRecord) {
    event.preventDefault();
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const password = String(form.get("password") ?? "");
    const body: { email?: string; status?: "ACTIVE" | "SUSPENDED"; password?: string } = {
      email: String(form.get("email")),
      status: String(form.get("status")) as "ACTIVE" | "SUSPENDED"
    };
    if (password) body.password = password;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await adminUpdateUser(csrf, user.id, body);
      setUsers((current) => current.map((item) => item.id === user.id ? result.data : item));
      formElement.reset();
      setMessage(`Updated ${result.data.email}.`);
    } catch (requestError: unknown) {
      if (!redirectIfUnauthorized(requestError)) setError(requestError instanceof ApiError ? requestError.message : "Could not update the admin user.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="loading-state">Loading admin users…</p>;
  if (error && users.length === 0) return <div className="notice" role="alert"><strong>{error}</strong></div>;

  return <div className="admin-users-layout">
    <section className="form-panel">
      <h2>Invite an admin</h2>
      <p className="form-hint">Passwords are stored as scrypt verifiers and never returned to the browser.</p>
      <form className="form-stack" onSubmit={create}>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={200} /></label>
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Create admin"}</button>
      </form>
    </section>

    <section>
      <div className="section-heading"><div><h2>Admin users</h2></div><span className="form-hint">{users.length} account{users.length === 1 ? "" : "s"}</span></div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {message ? <p className="form-hint" role="status">{message}</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <caption className="sr-only">Managed admin users</caption>
          <thead><tr><th scope="col">Account</th><th scope="col">Status</th><th scope="col">Update access</th></tr></thead>
          <tbody>{users.map((user) => <tr key={user.id}>
            <td><strong>{user.email}</strong><small className="table-secondary">{user.id}</small></td>
            <td><span className={`status-chip status-${user.status.toLowerCase()}`}>{user.status.toLowerCase()}</span></td>
            <td><form className="admin-user-form" onSubmit={(event) => update(event, user)}>
              <label><span className="sr-only">Email for {user.email}</span><input name="email" type="email" defaultValue={user.email} required maxLength={254} /></label>
              <label><span className="sr-only">Status for {user.email}</span><select name="status" defaultValue={user.status}><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option></select></label>
              <label><span className="sr-only">New password for {user.email}</span><input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={200} placeholder="New password (optional)" /></label>
              <button className="button button-secondary" type="submit" disabled={busy}>Save</button>
            </form></td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  </div>;
}
