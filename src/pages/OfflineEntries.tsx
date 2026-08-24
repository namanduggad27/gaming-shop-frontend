import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { offlineEntriesApi } from "../api/endpoints/offline-entries";
import { gameTypesApi } from "../api/endpoints/game-types";
import { stationsApi } from "../api/endpoints/stations";
import { usersApi } from "../api/endpoints/users";
import { formatDateTime, formatCurrency } from "../lib/utils";
import { useAuthStore } from "../store/auth.store";

export default function OfflineEntries() {
  const qc = useQueryClient();
  const userId = useAuthStore(s => s.userId);
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ staffUserId:userId??"", customerId:"", gameTypeId:"", stationId:"", startAt:"", endAt:"", amount:"", source:"walk_in" });

  const { data, isLoading } = useQuery({ queryKey:["offline-entries",page], queryFn:()=>offlineEntriesApi.list(page) });
  const { data: gts } = useQuery({ queryKey:["game-types-all"], queryFn:()=>gameTypesApi.list(1,100) });
  const { data: stations } = useQuery({ queryKey:["stations-all"], queryFn:()=>stationsApi.list(1,100) });
  const create = useMutation({ mutationFn:offlineEntriesApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["offline-entries"]}); setShowForm(false); toast.success("Entry logged"); }});
  const del = useMutation({ mutationFn:offlineEntriesApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["offline-entries"]}); toast.success("Deleted"); }});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.count ?? 0} entries</p>
        <button onClick={()=>setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500"><Plus size={16}/> Log Entry</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-700">New Walk-In Entry</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Game Type</label>
              <select value={form.gameTypeId} onChange={e=>setForm({...form,gameTypeId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select</option>{gts?.data?.map((g:any)=><option key={g.id} value={g.id}>{g.name}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Station (optional)</label>
              <select value={form.stationId} onChange={e=>setForm({...form,stationId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select</option>{stations?.data?.map((s:any)=><option key={s.id} value={s.id}>{s.name}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Start Time</label><input type="datetime-local" value={form.startAt} onChange={e=>setForm({...form,startAt:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">End Time</label><input type="datetime-local" value={form.endAt} onChange={e=>setForm({...form,endAt:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Amount</label><input value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="e.g. 200" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>create.mutate(form)} disabled={create.isPending} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-500 disabled:opacity-50">Save</button>
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200">Cancel</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Start","End","Amount","Source",""].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {data?.data?.map((e:any)=>(
              <tr key={e.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 text-slate-600">{formatDateTime(e.startAt)}</td>
                <td className="px-6 py-3 text-slate-500">{e.endAt ? formatDateTime(e.endAt) : " "}</td>
                <td className="px-6 py-3 font-medium text-slate-700">{formatCurrency(e.amount)}</td>
                <td className="px-6 py-3 text-slate-500">{e.source}</td>
                <td className="px-6 py-3"><button onClick={()=>del.mutate(e.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-40">Prev</button>
          <span className="text-sm text-slate-500">Page {page}</span>
          <button onClick={()=>setPage(p=>p+1)} disabled={(data?.data?.length??0)<20} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  );
}
