import { ReactNode } from "react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="Camera Rental home">Camera Rental</a>
      <nav aria-label="Primary navigation">
        <a href="/equipment">Equipment</a>
        <a href="/book">Request</a>
        <a href="/contact">Contact</a>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <span>Camera Rental</span>
      <span>Questions? <a href="mailto:hello@example.com">hello@example.com</a></span>
    </footer>
  );
}

export function SiteFrame({ children }: { children: ReactNode }) {
  return <div className="site-shell"><SiteHeader /><main className="page-shell">{children}</main><SiteFooter /></div>;
}
