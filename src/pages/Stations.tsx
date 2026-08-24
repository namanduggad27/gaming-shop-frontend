import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Monitor } from "lucide-react";
import { stationsApi } from "../api/endpoints/stations";
import { gameTypesApi } from "../api/endpoints/game-types";

const empty = { name:"", gameTypeId:"", capacity:"", location:"", isActive:true };

export default function Stations() {
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data } = useQuery({ queryKey:["stations"], queryFn:()=>stationsApi.list(1,100) });
  const { data: gts } = useQuery({ queryKey:["game-types-all"], queryFn:()=>gameTypesApi.list(1,100) });
  const create = useMutation({ mutationFn:stationsApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["stations"]}); reset(); toast.success("Station created"); }});
  const update = useMutation({ mutationFn:({id,d}:any)=>stationsApi.update(id,d), onSuccess:()=>{ qc.invalidateQueries({queryKey:["stations"]}); reset(); toast.success("Updated"); }});
  const del = useMutation({ mutationFn:stationsApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["stations"]}); toast.success("Deleted"); }});

  const reset = () => { setForm(empty); setEditing(null); setShowForm(false); };
  const startEdit = (s:any) => { setForm({name:s.name,gameTypeId:s.gameTypeId,capacity:s.capacity??"",location:s.location??"",isActive:s.isActive??true}); setEditing(s.id); setShowForm(true); };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.data?.length ?? 0} stations</p>
        <button onClick={()=>{ reset(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500"><Plus size={16}/> Add Station</button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-semibold text-slate-700">{editing?"Edit":"New"} Station</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Game Type</label>
              <select value={form.gameTypeId} onChange={e=>setForm({...form,gameTypeId:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                <option value="">Select</option>{gts?.data?.map((g:any)=><option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Capacity</label><input value={form.capacity} onChange={e=>setForm({...form,capacity:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
            <div><label className="block text-xs font-medium text-slate-500 mb-1">Location</label><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"/></div>
          </div>
          <div className="flex gap-3">
            <button onClick={()=>editing?update.mutate({id:editing,d:form}):create.mutate(form)} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-500">Save</button>
            <button onClick={reset} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {data?.data?.map((s:any)=>(
          <div key={s.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2"><Monitor size={18} className="text-blue-500"/><h3 className="font-semibold text-slate-800">{s.name}</h3></div>
              <div className="flex gap-2">
                <button onClick={()=>startEdit(s)} className="text-slate-400 hover:text-violet-600"><Pencil size={15}/></button>
                <button onClick={()=>del.mutate(s.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button>
              </div>
            </div>
            <div className="space-y-1 text-sm text-slate-500">
              {s.location && <p>?? {s.location}</p>}
              {s.capacity && <p>?? Capacity: {s.capacity}</p>}
            </div>
            <span className={`mt-3 inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${s.isActive?"bg-green-100 text-green-700":"bg-slate-100 text-slate-500"}`}>{s.isActive?"Active":"Inactive"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
