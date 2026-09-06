import AdminBookingDetailClient from "../../components/admin-booking-detail-client";
import { AdminChrome, AdminHeader } from "../../components/admin-chrome";

export default async function AdminBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminChrome><AdminHeader title="Request details" /><AdminBookingDetailClient id={id} /></AdminChrome>;
}
