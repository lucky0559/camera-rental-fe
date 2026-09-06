import BookingForm from "../components/booking-form";
import { SiteFrame } from "../components/site-chrome";
import { getEquipment } from "../../lib/api";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BookPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const selectedId = typeof params.equipmentId === "string" ? params.equipmentId : undefined;
  const catalog = await getEquipment();
  const selected = catalog.items.find((item) => item.id === selectedId) ?? (catalog.items.length === 1 ? catalog.items[0] : undefined);
  return (
    <SiteFrame>
      <section className="page-heading"><h1>Tell us what you need.</h1><p>Choose an item, share your dates, and send the project details. A request is reviewed by staff before anything is confirmed.</p></section>
      {!selected ? <section className="picker-section"><h2>Choose equipment</h2><div className="picker-list">{catalog.items.map((item) => <a className="picker-item" key={item.id} href={`/book?equipmentId=${encodeURIComponent(item.id)}`}><span><strong>{item.name}</strong><small>{item.category}</small></span><strong>{new Intl.NumberFormat("en-PH", { style: "currency", currency: item.currency, maximumFractionDigits: 0 }).format(item.dailyRateMinor / 100)} / day</strong></a>)}</div></section> : <section className="booking-panel"><div className="selected-equipment"><span>Selected equipment</span><strong>{selected.name}</strong><a href="/book">Change</a></div><BookingForm equipment={selected} /></section>}
      {catalog.error ? <div className="notice" role="alert"><strong>Catalog unavailable</strong><p>{catalog.error}</p></div> : null}
    </SiteFrame>
  );
}
