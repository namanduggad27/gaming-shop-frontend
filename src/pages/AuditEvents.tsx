import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { auditEventsApi } from "../api/endpoints/audit-events";
import { formatDateTime } from "../lib/utils";

export default function AuditEvents() {
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string|null>(null);
  const { data, isLoading } = useQuery({ queryKey:["audit-events",page], queryFn:()=>auditEventsApi.list(page) });

  return (
    <div className="space-y-6">
      <p className="text-slate-500 text-sm">{data?.count ?? 0} events   read only audit log</p>
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Action","Target","Actor","Timestamp",""].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {!isLoading && data?.data?.length === 0 && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">No audit events yet</td></tr>}
            {data?.data?.map((e:any)=>(
              <>
                <tr key={e.id} className="hover:bg-slate-50 cursor-pointer" onClick={()=>setExpanded(expanded===e.id?null:e.id)}>
                  <td className="px-6 py-3 font-medium text-slate-700">{e.action}</td>
                  <td className="px-6 py-3 text-slate-500">{e.targetModel} {e.targetId ? `#${e.targetId.slice(0,8)}` : ""}</td>
                  <td className="px-6 py-3 font-mono text-xs text-slate-400">{e.actorUserId?.slice(0,8) ?? "system"} </td>
                  <td className="px-6 py-3 text-slate-500">{formatDateTime(e.createdAt)}</td>
                  <td className="px-6 py-3 text-slate-400 text-xs">{expanded===e.id?"?":"?"}</td>
                </tr>
                {expanded===e.id && e.payload && (
                  <tr key={e.id+"-payload"}><td colSpan={5} className="px-6 py-3 bg-slate-50">
                    <pre className="text-xs text-slate-600 overflow-x-auto">{JSON.stringify(e.payload, null, 2)}</pre>
                  </td></tr>
                )}
              </>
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
