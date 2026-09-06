import AdminUsersClient from "../components/admin-users-client";
import { AdminChrome, AdminHeader } from "../components/admin-chrome";

export default function AdminUsersPage() {
  return <AdminChrome><AdminHeader title="Admin users" description="Manage staff access, suspend accounts, and rotate credentials without exposing password data." /><AdminUsersClient /></AdminChrome>;
}
