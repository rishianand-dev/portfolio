import { cookies } from "next/headers";

import AdminDashboard from "@/components/admin-dashboard";
import { adminCookieName, getPortfolioState, isAdminSessionTokenValid } from "@/lib/portfolio";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const isAuthenticated = isAdminSessionTokenValid(cookieStore.get(adminCookieName)?.value);
  const portfolio = await getPortfolioState();

  return <AdminDashboard initialAuthenticated={isAuthenticated} initialPortfolio={portfolio} />;
}
