import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { usersApi } from "../api/endpoints/users";
import { rolesApi } from "../api/endpoints/roles";
import { formatDateTime } from "../lib/utils";

export default function Users() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ email:"", password:"", displayName:"", phone:"", roleId:"" });

  const { data, isLoading } = useQuery({ queryKey:["users",page], queryFn:()=>usersApi.list(page) });
  const { data: roles } = useQuery({ queryKey:["roles-all"], queryFn:()=>rolesApi.list(1,100) });
  const create = useMutation({ mutationFn:usersApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["users"]}); setShowForm(false); toast.success("User created"); }});
  const del = useMutation({ mutationFn:usersApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["users"]}); toast.success("Deleted"); }});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.count ?? 0} users</p>
        <button onClick={()=>setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500"><Plus size={16}/> Add User</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-700">New User</h3>
          <div className="grid grid-cols-2 gap-4">
            {[["email","Email","email"],["password","Password","password"],["displayName","Display Name","text"],["phone","Phone","text"]].map(([k,l,t])=>(
              <div key={k}><label className="block text-xs font-medium text-slate-500 mb-1">{l}</label>
              <input type={t} value={(form as any)[k]} onChange={e=>setForm({...form,[k]:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            ))}
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Role</label>
              <select value={form.roleId} onChange={e=>setForm({...form,roleId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select role</option>{roles?.data?.map((r:any)=><option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>create.mutate(form)} disabled={create.isPending} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-500 disabled:opacity-50">Save</button>
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200">Cancel</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{["Email","Name","Phone","Active","Last Login",""].map(h=><th key={h} className="px-6 py-3 text-left font-medium">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">Loading </td></tr>}
            {data?.data?.map((u:any)=>(
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 text-slate-700">{u.email}</td>
                <td className="px-6 py-3 text-slate-600">{u.displayName ?? " "}</td>
                <td className="px-6 py-3 text-slate-500">{u.phone ?? " "}</td>
                <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.isActive?"bg-green-100 text-green-700":"bg-slate-100 text-slate-500"}`}>{u.isActive?"Active":"Inactive"}</span></td>
                <td className="px-6 py-3 text-slate-500">{formatDateTime(u.lastLoginAt)}</td>
                <td className="px-6 py-3"><button onClick={()=>del.mutate(u.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button></td>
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
