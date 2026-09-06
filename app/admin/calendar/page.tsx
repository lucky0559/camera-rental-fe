import AdminCalendarClient from "../components/admin-calendar-client";
import { AdminChrome, AdminHeader } from "../components/admin-chrome";

export default function AdminCalendarPage() {
  return <AdminChrome><AdminHeader title="Availability calendar" description="See confirmed rentals and manual blocks for the selected window." /><AdminCalendarClient /></AdminChrome>;
}
