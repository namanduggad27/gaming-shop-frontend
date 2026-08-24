import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { rolesApi } from "../api/endpoints/roles";

export default function Roles() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:"", description:"" });

  const { data, isLoading } = useQuery({ queryKey:["roles"], queryFn:()=>rolesApi.list(1,100) });
  const create = useMutation({ mutationFn:rolesApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["roles"]}); setShowForm(false); toast.success("Role created"); }});
  const del = useMutation({ mutationFn:rolesApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["roles"]}); toast.success("Deleted"); }});

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.data?.length ?? 0} roles</p>
        <button onClick={()=>setShowForm(true)} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500"><Plus size={16}/> Add Role</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-sm">
          <h3 className="font-semibold text-slate-700">New Role</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>create.mutate(form)} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg">Save</button>
            <button onClick={()=>setShowForm(false)} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200">Cancel</button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {isLoading && <p className="text-slate-400">Loading </p>}
        {data?.data?.map((r:any)=>(
          <div key={r.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-slate-800">{r.name}</h3>
                {r.description && <p className="text-sm text-slate-500 mt-1">{r.description}</p>}
              </div>
              <div className="flex items-center gap-2">
                {r.isSystem && <span className="px-2 py-0.5 bg-violet-100 text-violet-700 text-xs rounded-full font-medium">System</span>}
                {!r.isSystem && <button onClick={()=>del.mutate(r.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
