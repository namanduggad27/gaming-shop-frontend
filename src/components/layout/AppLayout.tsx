import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { Toaster } from "sonner";

const titles: Record<string,string> = {
  "/dashboard":"Dashboard", "/bookings":"Bookings", "/stations":"Stations",
  "/game-types":"Game Types", "/payments":"Payments", "/offline-entries":"Offline Entries",
  "/shifts":"Shifts", "/users":"Users", "/roles":"Roles", "/coupons":"Coupons",
  "/memberships":"Memberships", "/price-rules":"Price Rules", "/audit-events":"Audit Log",
};

export function AppLayout() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated());
  const { pathname } = useLocation();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <Header title={titles[pathname] ?? "Gaming Shop"} />
        <main className="flex-1 p-8 bg-slate-50 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
