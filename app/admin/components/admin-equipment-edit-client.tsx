"use client";

import { useEffect, useState } from "react";
import { adminEquipmentDetail, ApiError, EquipmentRecord } from "../../../lib/api";
import AdminEquipmentForm from "./admin-equipment-form";
import AdminEquipmentImages from "./admin-equipment-images";

export default function AdminEquipmentEditClient({ equipmentId }: { equipmentId: string }) {
  const [equipment, setEquipment] = useState<EquipmentRecord>();
  const [error, setError] = useState("");

  useEffect(() => {
    const csrf = sessionStorage.getItem("camera-rental-csrf");
    if (!csrf) { window.location.href = "/admin/login"; return; }
    adminEquipmentDetail(csrf, equipmentId)
      .then((response) => setEquipment(response.data))
      .catch((requestError: unknown) => {
        if (requestError instanceof ApiError && requestError.status === 401) window.location.href = "/admin/login";
        else setError(requestError instanceof ApiError ? requestError.message : "Equipment details are unavailable.");
      });
  }, [equipmentId]);

  if (error) return <div className="notice" role="alert"><strong>{error}</strong><p><a href="/admin/equipment">Back to equipment</a></p></div>;
  if (!equipment) return <p className="loading-state" role="status">Loading equipment details…</p>;
  return <><AdminEquipmentForm equipmentId={equipmentId} initial={equipment} /><AdminEquipmentImages equipmentId={equipmentId} initialImages={equipment.images} /></>;
}
