import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { paymentsApi } from "../api/endpoints/payments";
import { formatCurrency, formatDateTime } from "../lib/utils";

const STATUS_COLORS: Record<string,string> = {
  pending:"bg-yellow-100 text-yellow-700", completed:"bg-green-100 text-green-700",
  failed:"bg-red-100 text-red-600", refunded:"bg-slate-100 text-slate-500",
};

export default function Payments() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey:["payments",page], queryFn:()=>paymentsApi.list(page) });

  return (
    <div className="space-y-6">
      <p className="text-slate-500 text-sm">{data?.count ?? 0} payments</p>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Amount","Currency","Status","Provider","Recorded At"].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {data?.data?.map((p:any)=>(
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 font-semibold text-slate-700">{formatCurrency(p.amount, p.currency)}</td>
                <td className="px-6 py-3 text-slate-500">{p.currency}</td>
                <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[p.status]??""}`}>{p.status}</span></td>
                <td className="px-6 py-3 text-slate-500">{p.provider ?? " "}</td>
                <td className="px-6 py-3 text-slate-500">{formatDateTime(p.recordedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-40">Prev</button>
          <span className="text-sm text-slate-500">Page {page}</span>
          <button onClick={()=>setPage(p=>p+1)} disabled={(data?.data?.length??0)<20} className="px-3 py-1 text-sm border rounded-lg disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  );
}
