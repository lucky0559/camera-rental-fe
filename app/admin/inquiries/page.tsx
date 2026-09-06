import AdminInquiriesClient from "../components/admin-inquiries-client";
import { AdminChrome, AdminHeader } from "../components/admin-chrome";

export default function AdminInquiriesPage() {
  return <AdminChrome><AdminHeader title="Inquiries" description="Answer questions and keep the contact queue clear." /><AdminInquiriesClient /></AdminChrome>;
}
