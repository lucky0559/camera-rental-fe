import EquipmentCard from "../components/equipment-card";
import { SiteFrame } from "../components/site-chrome";
import { getEquipment } from "../../lib/api";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function EquipmentPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : undefined;
  const search = typeof params.search === "string" ? params.search : undefined;
  const catalog = await getEquipment({ category, search });
  return (
    <SiteFrame>
      <section className="page-heading"><h1>Equipment that is ready to work.</h1><p>Compare bodies, lenses, and daily rates. Select an item to check dates and send a request.</p></section>
      <form className="filter-bar" method="get" aria-label="Filter equipment">
        <label>Search<input name="search" defaultValue={search} placeholder="Try Sony or lens" /></label>
        <label>Category<select name="category" defaultValue={category ?? ""}><option value="">All categories</option><option value="camera">Cameras</option><option value="lens">Lenses</option><option value="audio">Audio</option><option value="lighting">Lighting</option></select></label>
        <button className="button button-secondary" type="submit">Apply filters</button>
      </form>
      {catalog.error ? <div className="notice" role="alert"><strong>Catalog unavailable</strong><p>{catalog.error}</p></div> : catalog.items.length ? <div className="catalog-grid">{catalog.items.map((item) => <EquipmentCard item={item} key={item.id} />)}</div> : <div className="notice"><strong>No items match those filters.</strong><p>Try a different category or clear the search.</p></div>}
    </SiteFrame>
  );
}
