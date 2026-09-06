import AdminSettingsClient from "../components/admin-settings-client";
import { AdminChrome, AdminHeader } from "../components/admin-chrome";

export default function AdminSettingsPage() {
  return <AdminChrome><AdminHeader title="Settings" description="Keep the public contact details and booking window aligned with operations." /><AdminSettingsClient /></AdminChrome>;
}
