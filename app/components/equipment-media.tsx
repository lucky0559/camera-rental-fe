import { EquipmentRecord } from "../../lib/api";

export default function EquipmentMedia({ item, href, detail = false }: { item: EquipmentRecord; href?: string; detail?: boolean }) {
  const cover = item.images?.find((image) => image.isCover) ?? item.images?.[0];
  const className = `equipment-media${cover ? " has-image" : ""}${detail ? " detail-media" : ""}`;
  const content = <>
    {cover ? <img src={cover.url} alt={cover.altText} loading={detail ? "eager" : "lazy"} /> : <div className="media-placeholder" aria-hidden="true" />}
    <div className="equipment-media-copy"><span>{item.brand}</span><strong>{item.model}</strong>{cover ? null : <small>No image available</small>}</div>
  </>;
  return href ? <a className={className} aria-label={`View ${item.name}`} href={href}>{content}</a> : <div className={className}>{content}</div>;
}
