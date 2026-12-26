import { getAdminSession } from "@/lib/auth";
import { getPortfolioData } from "@/lib/portfolioServer";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLogin />;
  }

  const initialData = await getPortfolioData();

  return (
    <AdminDashboard
      adminName={session.user?.name || "Admin"}
      initialData={initialData}
    />
  );
}
