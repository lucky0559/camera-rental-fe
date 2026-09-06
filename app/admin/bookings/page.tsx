import AdminBookingsClient from "../components/admin-bookings-client";
import { AdminChrome, AdminHeader } from "../components/admin-chrome";

export default function AdminBookingsPage() {
  return <AdminChrome><AdminHeader title="Booking requests" description="Review dates, customer notes, and the server-calculated estimate before deciding." /><AdminBookingsClient /></AdminChrome>;
}
