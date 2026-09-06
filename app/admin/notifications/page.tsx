import AdminNotificationsClient from "../components/admin-notifications-client";
import { AdminChrome, AdminHeader } from "../components/admin-chrome";

export default function AdminNotificationsPage() {
  return <AdminChrome><AdminHeader title="Email deliveries" description="See delivery attempts and retry failures without hiding the customer-facing status." /><AdminNotificationsClient /></AdminChrome>;
}
