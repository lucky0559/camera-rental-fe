import { notFound } from "next/navigation";
import BookingForm from "../../components/booking-form";
import { SiteFrame } from "../../components/site-chrome";
import { formatDailyRate, getEquipmentBySlug } from "../../../lib/api";
import EquipmentMedia from "../../components/equipment-media";

export const dynamic = "force-dynamic";

export default async function EquipmentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let equipment;
  try { equipment = await getEquipmentBySlug(slug); } catch { notFound(); }

  return (
    <SiteFrame>
      <p className="breadcrumb"><a href="/equipment">Equipment</a> <span aria-hidden="true">/</span> {equipment.name}</p>
      <section className="detail-layout">
        <EquipmentMedia item={equipment} detail />
        <div className="detail-copy"><h1>{equipment.name}</h1><p className="lede">{equipment.description}</p><div className="detail-rate"><span>Daily rate</span><strong>{formatDailyRate(equipment.dailyRateMinor, equipment.currency)}</strong></div><a className="button button-primary" href="#booking-form">Choose dates</a></div>
      </section>
      <section className="detail-sections">
        <div><h2>Included</h2><ul className="plain-list">{(equipment.includedItems ?? []).map((item) => <li key={item}>{item}</li>)}</ul></div>
        <div><h2>Specifications</h2><dl className="spec-list">{Object.entries(equipment.specifications ?? {}).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl></div>
      </section>
      <section id="booking-form" className="booking-panel"><div className="section-heading"><div><h2>Check dates and send a request.</h2><p>No payment is taken. Staff confirm availability before pickup.</p></div></div><BookingForm equipment={equipment} /></section>
    </SiteFrame>
  );
}
