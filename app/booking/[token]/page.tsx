import { notFound } from "next/navigation";
import { ApiError, formatDailyRate, formatDate, getBookingStatus } from "../../../lib/api";
import { SiteFrame } from "../../components/site-chrome";

export const dynamic = "force-dynamic";

export default async function BookingStatusPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let booking;
  try {
    booking = await getBookingStatus(token);
  } catch (error) {
    if (error instanceof ApiError && error.payload?.error?.code === "BOOKING_STATUS_EXPIRED") {
      return (
        <SiteFrame>
          <section className="page-heading">
            <h1>This status link has expired.</h1>
            <p>For privacy, expired links no longer display booking details. Submit a new request if you still need a rental.</p>
            <a className="button button-primary" href="/book">Start a new request</a>
          </section>
        </SiteFrame>
      );
    }
    notFound();
  }
  return (
    <SiteFrame>
      <section className="page-heading"><h1>{booking.referenceCode}</h1><p>This request is <strong>{booking.status.toLowerCase()}</strong>. Keep this private link for updates.</p></section>
      <section className="status-layout"><div className="status-summary"><span className={`status-chip status-${booking.status.toLowerCase()}`}>{booking.status}</span><dl className="summary-list"><div><dt>Dates</dt><dd>{formatDate(booking.startDate)} – {formatDate(booking.endDate)}</dd></div><div><dt>Requested by</dt><dd>{booking.customerName}</dd></div><div><dt>Total</dt><dd>{formatDailyRate(booking.totalMinor, booking.currency)}</dd></div>{booking.rentalStatus ? <div><dt>Rental</dt><dd>{booking.rentalStatus}</dd></div> : null}</dl>{booking.decisionReason ? <div className="notice"><strong>Staff note</strong><p>{booking.decisionReason}</p></div> : null}</div><div><h2>Requested equipment</h2><ul className="line-list">{booking.items.map((item) => <li key={item.equipmentId}><span>{item.name}</span><strong>{formatDailyRate(item.lineTotalMinor, booking.currency)}</strong></li>)}</ul><p className="form-hint">Status links expire after the request retention window.</p></div></section>
    </SiteFrame>
  );
}
