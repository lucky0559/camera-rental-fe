import { formatDailyRate, getEquipment, getHealth, EquipmentRecord } from "../lib/api";
import { SiteFooter, SiteHeader } from "./components/site-chrome";
import EquipmentMedia from "./components/equipment-media";

export const dynamic = "force-dynamic";

function EquipmentCard({ item }: { item: EquipmentRecord }) {
  return (
    <article className="equipment-card">
      <EquipmentMedia item={item} href={`/equipment/${item.slug}`} />
      <div className="equipment-card-body">
        <div className="equipment-card-heading">
          <div>
            <h2><a href={`/equipment/${item.slug}`}>{item.name}</a></h2>
            <p>{item.category}</p>
          </div>
          <span className="availability-badge">Available</span>
        </div>
        <p className="equipment-description">{item.description}</p>
        <div className="equipment-card-footer">
          <span className="rate-label">Daily rate</span>
          <strong>{formatDailyRate(item.dailyRateMinor, item.currency)}</strong>
        </div>
      </div>
    </article>
  );
}

export default async function HomePage() {
  const [catalog, health] = await Promise.all([getEquipment(), getHealth()]);

  return (
    <div className="site-shell">
      <SiteHeader />

      <main className="page-shell">
        <section className="page-intro" aria-labelledby="page-title">
          <div>
            <h1 id="page-title">Equipment for your next shoot.</h1>
            <p>Browse the current camera and lens catalog. Choose your dates on an equipment page to request a rental quote.</p>
          </div>
          <div className={`service-status ${health.online ? "is-online" : "is-offline"}`} role="status">
            <span className="status-mark" aria-hidden="true">{health.online ? "✓" : "—"}</span>
            <span>{health.online ? "Catalog service online" : "Catalog service unavailable"}</span>
          </div>
        </section>

        <section id="equipment" className="catalog-section" aria-labelledby="equipment-heading">
          <div className="section-heading">
            <div>
              <h2 id="equipment-heading">Current equipment</h2>
              <p>{catalog.items.length > 0 ? `${catalog.items.length} published items` : "Published items will appear here."}</p>
            </div>
          </div>

          {catalog.error ? (
            <div className="notice" role="alert">
              <strong>Catalog unavailable</strong>
              <p>{catalog.error} Start the backend locally or try again shortly.</p>
            </div>
          ) : catalog.items.length > 0 ? (
            <div className="catalog-grid">
              {catalog.items.map((item) => <EquipmentCard item={item} key={item.id} />)}
            </div>
          ) : (
            <div className="notice">
              <strong>No published equipment yet</strong>
              <p>Once an admin publishes inventory, it will be listed here with its daily rate and rental details.</p>
            </div>
          )}
        </section>

        <section id="how-it-works" className="process-section" aria-labelledby="process-heading">
          <h2 id="process-heading">How a rental request works</h2>
          <ol className="process-list">
            <li><strong>Choose equipment</strong><span>Compare the current catalog and daily rates.</span></li>
            <li><strong>Share your dates</strong><span>We check the selected range against the rental calendar.</span></li>
            <li><strong>Receive a decision</strong><span>An admin confirms or replies to your booking request by email.</span></li>
          </ol>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
