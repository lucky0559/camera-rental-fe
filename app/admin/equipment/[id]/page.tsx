import AdminEquipmentEditClient from "../../components/admin-equipment-edit-client";
import { AdminChrome, AdminHeader } from "../../components/admin-chrome";

export default async function EditEquipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminChrome><AdminHeader title="Edit equipment" description="Keep public details, pricing, and inventory identifiers current." /><div className="form-panel"><AdminEquipmentEditClient equipmentId={id} /></div></AdminChrome>;
}
