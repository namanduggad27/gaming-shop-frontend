import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import {
  LayoutDashboard, Calendar, Monitor, Gamepad2, CreditCard,
  ClipboardList, Clock, Users, Shield, Tag, Crown,
  TrendingUp, FileText, LogOut, Zap
} from "lucide-react";

const nav = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/bookings", icon: Calendar, label: "Bookings" },
  { to: "/stations", icon: Monitor, label: "Stations" },
  { to: "/game-types", icon: Gamepad2, label: "Game Types" },
  { to: "/payments", icon: CreditCard, label: "Payments" },
  { to: "/offline-entries", icon: ClipboardList, label: "Offline Entries" },
  { to: "/shifts", icon: Clock, label: "Shifts" },
  { to: "/users", icon: Users, label: "Users" },
  { to: "/roles", icon: Shield, label: "Roles" },
  { to: "/coupons", icon: Tag, label: "Coupons" },
  { to: "/memberships", icon: Crown, label: "Memberships" },
  { to: "/price-rules", icon: TrendingUp, label: "Price Rules" },
  { to: "/audit-events", icon: FileText, label: "Audit Log" },
];

export function Sidebar() {
  const clearAuth = useAuthStore(s => s.clearAuth);
  const navigate = useNavigate();

  const handleLogout = () => { clearAuth(); navigate("/login"); };

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-slate-900 text-slate-100 shrink-0">
      <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-700">
        <Zap className="text-violet-400" size={22} />
        <span className="font-bold text-lg tracking-tight">Gaming Shop</span>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to} to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-red-400 transition-colors"
        >
          <LogOut size={17} /> Logout
        </button>
      </div>
    </aside>
  );
}
