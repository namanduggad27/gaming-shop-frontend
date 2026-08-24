import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2, RotateCcw } from "lucide-react";
import { bookingsApi } from "../api/endpoints/bookings";
import { gameTypesApi } from "../api/endpoints/game-types";
import { usersApi } from "../api/endpoints/users";
import { formatDateTime, formatCurrency } from "../lib/utils";

const STATUS_COLORS: Record<string,string> = {
  pending:"bg-yellow-100 text-yellow-700", confirmed:"bg-blue-100 text-blue-700",
  active:"bg-green-100 text-green-700", completed:"bg-slate-100 text-slate-600",
  cancelled:"bg-red-100 text-red-600",
};

export default function Bookings() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ userId:"", gameTypeId:"", scheduledStartAt:"", scheduledEndAt:"", status:"pending", players:"", totalAmount:"" });

  const { data, isLoading } = useQuery({ queryKey:["bookings",page], queryFn:()=>bookingsApi.list(page) });
  const { data: gts } = useQuery({ queryKey:["game-types-all"], queryFn:()=>gameTypesApi.list(1,100) });
  const { data: users } = useQuery({ queryKey:["users-all"], queryFn:()=>usersApi.list(1,100) });

  const create = useMutation({ mutationFn: bookingsApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["bookings"]}); setShowCreate(false); toast.success("Booking created"); } });
  const del = useMutation({ mutationFn: bookingsApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["bookings"]}); toast.success("Booking cancelled"); } });
  const restore = useMutation({ mutationFn: bookingsApi.restore, onSuccess:()=>{ qc.invalidateQueries({queryKey:["bookings"]}); toast.success("Booking restored"); } });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-slate-500 text-sm">{data?.count ?? 0} total bookings</p>
        <button onClick={()=>setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500 transition">
          <Plus size={16}/> New Booking
        </button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-semibold text-slate-700">Create Booking</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">User</label>
              <select value={form.userId} onChange={e=>setForm({...form,userId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select user</option>
                {users?.data?.map((u:any) => <option key={u.id} value={u.id}>{u.displayName ?? u.email}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Game Type</label>
              <select value={form.gameTypeId} onChange={e=>setForm({...form,gameTypeId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select game type</option>
                {gts?.data?.map((g:any) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Start</label>
              <input type="datetime-local" value={form.scheduledStartAt} onChange={e=>setForm({...form,scheduledStartAt:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">End</label>
              <input type="datetime-local" value={form.scheduledEndAt} onChange={e=>setForm({...form,scheduledEndAt:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Players</label>
              <input value={form.players} onChange={e=>setForm({...form,players:e.target.value})} placeholder="e.g. 4" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Total Amount</label>
              <input value={form.totalAmount} onChange={e=>setForm({...form,totalAmount:e.target.value})} placeholder="e.g. 500" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>create.mutate(form)} disabled={create.isPending} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-500 disabled:opacity-50">Save</button>
            <button onClick={()=>setShowCreate(false)} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>{["Status","Start","End","Players","Amount","Actions"].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
              {!isLoading && data?.data?.length === 0 && <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">No bookings yet</td></tr>}
              {data?.data?.map((b:any) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[b.status]??""}`}>{b.status}</span></td>
                  <td className="px-6 py-3 text-slate-600">{formatDateTime(b.scheduledStartAt)}</td>
                  <td className="px-6 py-3 text-slate-600">{formatDateTime(b.scheduledEndAt)}</td>
                  <td className="px-6 py-3 text-slate-600">{b.players ?? " "}</td>
                  <td className="px-6 py-3 text-slate-600">{formatCurrency(b.totalAmount)}</td>
                  <td className="px-6 py-3 flex gap-2">
                    {b.status !== "cancelled" && (
                      <button onClick={()=>del.mutate(b.id)} className="text-red-400 hover:text-red-600"><Trash2 size={15}/></button>
                    )}
                    {b.status === "cancelled" && (
                      <button onClick={()=>restore.mutate(b.id)} className="text-green-500 hover:text-green-700"><RotateCcw size={15}/></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-40 hover:bg-slate-50">Prev</button>
          <span className="text-sm text-slate-500">Page {page}</span>
          <button onClick={()=>setPage(p=>p+1)} disabled={(data?.data?.length??0)<20} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-40 hover:bg-slate-50">Next</button>
        </div>
      </div>
    </div>
  );
}
