import { ReactNode } from "react";
import AdminLogoutButton from "./admin-logout-button";

const links = [
  ["Overview", "/admin"],
  ["Booking requests", "/admin/bookings"],
  ["Equipment", "/admin/equipment"],
  ["Calendar", "/admin/calendar"],
  ["Inquiries", "/admin/inquiries"],
  ["Email deliveries", "/admin/notifications"],
  ["Settings", "/admin/settings"],
  ["Admin users", "/admin/users"]
] as const;

export function AdminChrome({ children }: { children: ReactNode }) {
  return <div className="admin-layout"><aside className="admin-sidebar"><a className="admin-brand" href="/admin">Camera Rental<span>Operations</span></a><nav className="admin-nav" aria-label="Admin navigation">{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</nav><div className="admin-sidebar-footer"><a className="admin-public-link" href="/">View public site</a><AdminLogoutButton /></div></aside><main className="admin-main">{children}</main></div>;
}

export function AdminHeader({ title, description }: { title: string; description?: string }) {
  return <header className="admin-page-heading"><h1>{title}</h1>{description ? <p>{description}</p> : null}</header>;
}
