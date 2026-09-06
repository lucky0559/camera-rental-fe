import AdminEquipmentForm from "../../components/admin-equipment-form";
import { AdminChrome, AdminHeader } from "../../components/admin-chrome";

export default function NewEquipmentPage() {
  return <AdminChrome><AdminHeader title="Add equipment" description="Create a draft first; publish only when the public details are ready." /><div className="form-panel"><AdminEquipmentForm /></div></AdminChrome>;
}
