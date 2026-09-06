import AdminDashboardClient from "./components/admin-dashboard-client";
import { AdminChrome, AdminHeader } from "./components/admin-chrome";

export default function AdminPage() {
  return <AdminChrome><AdminHeader title="Good morning." description="Work that needs a decision first, followed by today’s handoffs." /><AdminDashboardClient /></AdminChrome>;
}
