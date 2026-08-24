import { useQuery } from "@tanstack/react-query";
import { bookingsApi } from "../api/endpoints/bookings";
import { paymentsApi } from "../api/endpoints/payments";
import { stationsApi } from "../api/endpoints/stations";
import { shiftsApi } from "../api/endpoints/shifts";
import { Calendar, CreditCard, Monitor, Clock, TrendingUp } from "lucide-react";
import { formatCurrency, formatDateTime } from "../lib/utils";

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

const STATUS_COLORS: Record<string,string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  active: "bg-green-100 text-green-700",
  completed: "bg-slate-100 text-slate-600",
  cancelled: "bg-red-100 text-red-600",
};

export default function Dashboard() {
  const { data: bookings } = useQuery({ queryKey: ["bookings",1,10], queryFn: () => bookingsApi.list(1,10) });
  const { data: payments } = useQuery({ queryKey: ["payments",1,50], queryFn: () => paymentsApi.list(1,50) });
  const { data: stations } = useQuery({ queryKey: ["stations",1,100], queryFn: () => stationsApi.list(1,100) });
  const { data: shifts } = useQuery({ queryKey: ["shifts",1,10], queryFn: () => shiftsApi.list(1,10) });

  const totalRevenue = payments?.data?.filter((p:any) => p.status === "completed")
    .reduce((sum:number, p:any) => sum + Number(p.amount ?? 0), 0) ?? 0;
  const activeStations = stations?.data?.filter((s:any) => s.isActive).length ?? 0;
  const openShifts = shifts?.data?.filter((s:any) => !s.endedAt).length ?? 0;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Total Bookings" value={bookings?.count ?? 0} icon={Calendar} color="bg-violet-500" />
        <StatCard title="Revenue" value={formatCurrency(String(totalRevenue))} icon={CreditCard} color="bg-emerald-500" />
        <StatCard title="Active Stations" value={activeStations} icon={Monitor} color="bg-blue-500" />
        <StatCard title="Open Shifts" value={openShifts} icon={Clock} color="bg-orange-500" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <TrendingUp size={18} className="text-violet-500" />
          <h2 className="font-semibold text-slate-700">Recent Bookings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {["ID","Status","Start","End","Amount"].map(h => (
                  <th key={h} className="px-6 py-3 text-left font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings?.data?.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">No bookings yet</td></tr>
              )}
              {bookings?.data?.map((b:any) => (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-3 font-mono text-xs text-slate-400">{b.id.slice(0,8)} </td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[b.status] ?? "bg-slate-100 text-slate-600"}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-600">{formatDateTime(b.scheduledStartAt)}</td>
                  <td className="px-6 py-3 text-slate-600">{formatDateTime(b.scheduledEndAt)}</td>
                  <td className="px-6 py-3 text-slate-600">{formatCurrency(b.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
