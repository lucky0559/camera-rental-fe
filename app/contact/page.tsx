import InquiryForm from "../components/inquiry-form";
import { SiteFrame } from "../components/site-chrome";

export default function ContactPage() {
  return <SiteFrame><section className="page-heading"><h1>Have a question before you book?</h1><p>Tell us about your shoot, dates, or a kit you are considering. We usually reply by the next business day.</p></section><section className="form-panel"><InquiryForm /></section></SiteFrame>;
}
