import AdminLoginForm from "../components/admin-login-form";

export default function AdminLoginPage() {
  return <main className="admin-login-page"><div className="admin-login-card"><h1>Sign in</h1><p>Review requests, manage inventory, and keep the rental calendar accurate.</p><AdminLoginForm /><a className="back-link" href="/">← Back to public site</a></div></main>;
}
