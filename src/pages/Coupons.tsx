import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { couponsApi } from "../api/endpoints/coupons";
import { formatDate } from "../lib/utils";

const empty = { code:"", description:"", discountType:"percentage", discountValue:"", validFrom:"", validUntil:"", usageLimit:"" };

export default function Coupons() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const { data, isLoading } = useQuery({ queryKey:["coupons",page], queryFn:()=>couponsApi.list(page) });
  const create = useMutation({ mutationFn:couponsApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["coupons"]}); setForm(empty); setShowForm(false); toast.success("Coupon created"); }});
  const del = useMutation({ mutationFn:couponsApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["coupons"]}); toast.success("Deleted"); }});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.count ?? 0} coupons</p>
        <button onClick={()=>setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500"><Plus size={16}/> Add Coupon</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-700">New Coupon</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Code</label><input value={form.code} onChange={e=>setForm({...form,code:e.target.value.toUpperCase()})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Type</label>
              <select value={form.discountType} onChange={e=>setForm({...form,discountType:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="percentage">Percentage</option><option value="fixed">Fixed</option>
              </select></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Value</label><input value={form.discountValue} onChange={e=>setForm({...form,discountValue:e.target.value})} placeholder="e.g. 10" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Usage Limit</label><input value={form.usageLimit} onChange={e=>setForm({...form,usageLimit:e.target.value})} placeholder="e.g. 100" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Valid From</label><input type="date" value={form.validFrom} onChange={e=>setForm({...form,validFrom:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Valid Until</label><input type="date" value={form.validUntil} onChange={e=>setForm({...form,validUntil:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div className="col-span-2"><label className="block text-xs font-medium text-slate-500 mb-1">Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>create.mutate(form)} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg">Save</button>
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200">Cancel</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Code","Type","Value","Valid From","Valid Until",""].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {data?.data?.map((c:any)=>{
              const expired = c.validUntil && new Date(c.validUntil) < new Date();
              return (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-mono font-bold text-violet-700">{c.code}</td>
                  <td className="px-6 py-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">{c.discountType}</span></td>
                  <td className="px-6 py-3 text-slate-700">{c.discountValue}{c.discountType==="percentage"?"%":""}</td>
                  <td className="px-6 py-3 text-slate-500">{formatDate(c.validFrom)}</td>
                  <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs ${expired?"bg-red-100 text-red-600":"text-slate-500"}`}>{formatDate(c.validUntil)}</span></td>
                  <td className="px-6 py-3"><button onClick={()=>del.mutate(c.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
