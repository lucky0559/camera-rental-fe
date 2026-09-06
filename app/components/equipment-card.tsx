import { EquipmentRecord, formatDailyRate } from "../../lib/api";
import EquipmentMedia from "./equipment-media";

export default function EquipmentCard({ item }: { item: EquipmentRecord }) {
  return (
    <article className="equipment-card">
      <EquipmentMedia item={item} href={`/equipment/${item.slug}`} />
      <div className="equipment-card-body">
        <div className="equipment-card-heading">
          <div><h2><a href={`/equipment/${item.slug}`}>{item.name}</a></h2><p>{item.category}</p></div>
          <span className="availability-badge">Available</span>
        </div>
        <p className="equipment-description">{item.description}</p>
        <div className="equipment-card-footer"><span className="rate-label">Daily rate</span><strong>{formatDailyRate(item.dailyRateMinor, item.currency)}</strong></div>
      </div>
    </article>
  );
}
