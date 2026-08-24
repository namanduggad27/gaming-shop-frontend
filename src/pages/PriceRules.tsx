import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { priceRulesApi } from "../api/endpoints/price-rules";
import { gameTypesApi } from "../api/endpoints/game-types";
import { formatDate } from "../lib/utils";

const empty = { gameTypeId:"", name:"", expression:"", priority:"0", active:true, effectiveFrom:"", effectiveUntil:"" };

export default function PriceRules() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const { data, isLoading } = useQuery({ queryKey:["price-rules"], queryFn:()=>priceRulesApi.list(1,100) });
  const { data: gts } = useQuery({ queryKey:["game-types-all"], queryFn:()=>gameTypesApi.list(1,100) });
  const create = useMutation({ mutationFn:priceRulesApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["price-rules"]}); setForm(empty); setShowForm(false); toast.success("Rule created"); }});
  const del = useMutation({ mutationFn:priceRulesApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["price-rules"]}); toast.success("Deleted"); }});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.data?.length ?? 0} rules</p>
        <button onClick={()=>setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500"><Plus size={16}/> Add Rule</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-700">New Price Rule</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Game Type</label>
              <select value={form.gameTypeId} onChange={e=>setForm({...form,gameTypeId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select</option>{gts?.data?.map((g:any)=><option key={g.id} value={g.id}>{g.name}</option>)}
              </select></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div className="col-span-2"><label className="block text-xs font-medium text-slate-500 mb-1">Expression</label><input value={form.expression} onChange={e=>setForm({...form,expression:e.target.value})} placeholder="e.g. base_price * 1.5" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Priority</label><input value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Effective From</label><input type="date" value={form.effectiveFrom} onChange={e=>setForm({...form,effectiveFrom:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>create.mutate(form)} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg">Save</button>
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200">Cancel</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Name","Expression","Priority","Effective From","Status",""].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {data?.data?.map((r:any)=>(
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 font-medium text-slate-700">{r.name}</td>
                <td className="px-6 py-3 font-mono text-xs text-slate-500">{r.expression}</td>
                <td className="px-6 py-3 text-slate-500">{r.priority ?? 0}</td>
                <td className="px-6 py-3 text-slate-500">{formatDate(r.effectiveFrom)}</td>
                <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${r.active?"bg-green-100 text-green-700":"bg-slate-100 text-slate-500"}`}>{r.active?"Active":"Inactive"}</span></td>
                <td className="px-6 py-3"><button onClick={()=>del.mutate(r.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
