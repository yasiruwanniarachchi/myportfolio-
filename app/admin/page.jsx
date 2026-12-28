import { getAdminSession } from "@/lib/auth";
import {
  getAdminSeasonalAndAnalyticsInitial,
  getPortfolioData,
} from "@/lib/portfolioServer";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();

  if (!session) {
    return <AdminLogin />;
  }

  const [initialData, { seasonalEvents, seasonalSettings }] = await Promise.all(
    [getPortfolioData(), getAdminSeasonalAndAnalyticsInitial()]
  );

  return (
    <AdminDashboard
      adminName={session.user?.name || "Admin"}
      initialData={initialData}
      initialSeasonalEvents={seasonalEvents}
      initialSeasonalSettings={seasonalSettings}
    />
  );
}
