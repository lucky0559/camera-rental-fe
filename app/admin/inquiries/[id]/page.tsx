import AdminInquiryDetailClient from "../../components/admin-inquiry-detail-client";
import { AdminChrome, AdminHeader } from "../../components/admin-chrome";

export default async function AdminInquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminChrome><AdminHeader title="Inquiry details" /><AdminInquiryDetailClient id={id} /></AdminChrome>;
}
