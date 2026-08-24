import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Play, Square, Trash2 } from "lucide-react";
import { shiftsApi } from "../api/endpoints/shifts";
import { usersApi } from "../api/endpoints/users";
import { formatDateTime } from "../lib/utils";
import { useAuthStore } from "../store/auth.store";

export default function Shifts() {
  const qc = useQueryClient();
  const userId = useAuthStore(s => s.userId);
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey:["shifts",page], queryFn:()=>shiftsApi.list(page) });
  const start = useMutation({ mutationFn:shiftsApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["shifts"]}); toast.success("Shift started"); }});
  const end = useMutation({ mutationFn:({id}:any)=>shiftsApi.update(id,{endedAt:new Date().toISOString()}), onSuccess:()=>{ qc.invalidateQueries({queryKey:["shifts"]}); toast.success("Shift ended"); }});
  const del = useMutation({ mutationFn:shiftsApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["shifts"]}); toast.success("Deleted"); }});

  const activeShift = data?.data?.find((s:any) => s.staffUserId === userId && !s.endedAt);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-slate-500 text-sm">{data?.count ?? 0} shifts</p>
        {!activeShift ? (
          <button onClick={()=>start.mutate({staffUserId:userId,startedAt:new Date().toISOString()})} disabled={start.isPending} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-500 disabled:opacity-50"><Play size={16}/> Start My Shift</button>
        ) : (
          <button onClick={()=>end.mutate({id:activeShift.id})} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-500"><Square size={16}/> End My Shift</button>
        )}
      </div>
      {activeShift && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-700 font-medium">
          ? Your shift is active   started {formatDateTime(activeShift.startedAt)}
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Staff ID","Started","Ended","Status",""].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {data?.data?.map((s:any)=>(
              <tr key={s.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 font-mono text-xs text-slate-400">{s.staffUserId.slice(0,8)} </td>
                <td className="px-6 py-3 text-slate-600">{formatDateTime(s.startedAt)}</td>
                <td className="px-6 py-3 text-slate-600">{s.endedAt ? formatDateTime(s.endedAt) : " "}</td>
                <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${!s.endedAt?"bg-green-100 text-green-700":"bg-slate-100 text-slate-500"}`}>{!s.endedAt?"Active":"Ended"}</span></td>
                <td className="px-6 py-3"><button onClick={()=>del.mutate(s.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button></td>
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
