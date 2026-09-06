import AdminEquipmentClient from "../components/admin-equipment-client";
import { AdminChrome, AdminHeader } from "../components/admin-chrome";

export default function AdminEquipmentPage() {
  return <AdminChrome><AdminHeader title="Equipment" description="Keep published inventory, rates, and item status current." /><AdminEquipmentClient /></AdminChrome>;
}
