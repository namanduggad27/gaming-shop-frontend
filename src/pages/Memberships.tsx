import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { membershipsApi } from "../api/endpoints/memberships";
import { usersApi } from "../api/endpoints/users";
import { formatDate } from "../lib/utils";

const TIER_COLORS: Record<string,string> = { bronze:"bg-orange-100 text-orange-700", silver:"bg-slate-100 text-slate-600", gold:"bg-yellow-100 text-yellow-700", platinum:"bg-violet-100 text-violet-700" };

export default function Memberships() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ userId:"", tier:"gold", startedAt:"", expiresAt:"", isActive:true });
  const { data, isLoading } = useQuery({ queryKey:["memberships",page], queryFn:()=>membershipsApi.list(page) });
  const { data: users } = useQuery({ queryKey:["users-all"], queryFn:()=>usersApi.list(1,100) });
  const create = useMutation({ mutationFn:membershipsApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["memberships"]}); setShowForm(false); toast.success("Membership created"); }});
  const del = useMutation({ mutationFn:membershipsApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["memberships"]}); toast.success("Deleted"); }});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.count ?? 0} memberships</p>
        <button onClick={()=>setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500"><Plus size={16}/> Add Membership</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-700">New Membership</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-500 mb-1">User</label>
              <select value={form.userId} onChange={e=>setForm({...form,userId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select user</option>{users?.data?.map((u:any)=><option key={u.id} value={u.id}>{u.displayName ?? u.email}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Tier</label>
              <select value={form.tier} onChange={e=>setForm({...form,tier:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                {["bronze","silver","gold","platinum"].map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Start Date</label><input type="date" value={form.startedAt} onChange={e=>setForm({...form,startedAt:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Expires</label><input type="date" value={form.expiresAt} onChange={e=>setForm({...form,expiresAt:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>create.mutate(form)} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg">Save</button>
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200">Cancel</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Tier","User ID","Started","Expires","Status",""].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {data?.data?.map((m:any)=>(
              <tr key={m.id} className="hover:bg-slate-50">
                <td className="px-6 py-3"><span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${TIER_COLORS[m.tier]??"bg-slate-100 text-slate-600"}`}>{m.tier}</span></td>
                <td className="px-6 py-3 font-mono text-xs text-slate-400">{m.userId.slice(0,8)} </td>
                <td className="px-6 py-3 text-slate-500">{formatDate(m.startedAt)}</td>
                <td className="px-6 py-3 text-slate-500">{formatDate(m.expiresAt)}</td>
                <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${m.isActive?"bg-green-100 text-green-700":"bg-slate-100 text-slate-500"}`}>{m.isActive?"Active":"Inactive"}</span></td>
                <td className="px-6 py-3"><button onClick={()=>del.mutate(m.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
