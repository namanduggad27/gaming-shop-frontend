import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { gameTypesApi } from "../api/endpoints/game-types";
import { formatCurrency } from "../lib/utils";

const empty = { name:"", description:"", basePrice:"", capacity:"", defaultDurationMinutes:"", active:true };

export default function GameTypes() {
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useQuery({ queryKey:["game-types"], queryFn:()=>gameTypesApi.list(1,100) });
  const create = useMutation({ mutationFn:gameTypesApi.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:["game-types"]}); reset(); toast.success("Game type created"); }});
  const update = useMutation({ mutationFn:({id,data}:any)=>gameTypesApi.update(id,data), onSuccess:()=>{ qc.invalidateQueries({queryKey:["game-types"]}); reset(); toast.success("Updated"); }});
  const del = useMutation({ mutationFn:gameTypesApi.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:["game-types"]}); toast.success("Deleted"); }});

  const reset = () => { setForm(empty); setEditing(null); setShowForm(false); };
  const startEdit = (g:any) => { setForm({name:g.name,description:g.description??"",basePrice:g.basePrice,capacity:g.capacity,defaultDurationMinutes:g.defaultDurationMinutes,active:g.active??true}); setEditing(g.id); setShowForm(true); };
  const save = () => editing ? update.mutate({id:editing,data:form}) : create.mutate(form);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{data?.data?.length ?? 0} game types</p>
        <button onClick={()=>{ reset(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-500">
          <Plus size={16}/> Add Game Type
        </button>
      </div>
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-semibold text-slate-700">{editing?"Edit":"New"} Game Type</h3>
          <div className="grid grid-cols-2 gap-4">
            {[["name","Name"],["basePrice","Base Price (?)"],["capacity","Capacity"],["defaultDurationMinutes","Duration (min)"]].map(([k,l])=>(
              <div key={k}>
                <label className="block text-xs font-medium text-slate-500 mb-1">{l}</label>
                <input value={(form as any)[k]} onChange={e=>setForm({...form,[k]:e.target.value})} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
              </div>
            ))}
            <div className="col-span-2">
              <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
              <textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={2} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={save} className="px-4 py-2 bg-violet-600 text-white text-sm rounded-lg hover:bg-violet-500">Save</button>
            <button onClick={reset} className="px-4 py-2 text-slate-600 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">Cancel</button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {isLoading && <p className="text-slate-400 col-span-3">Loading </p>}
        {data?.data?.map((g:any) => (
          <div key={g.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 space-y-3">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold text-slate-800">{g.name}</h3>
              <div className="flex gap-2">
                <button onClick={()=>startEdit(g)} className="text-slate-400 hover:text-violet-600"><Pencil size={15}/></button>
                <button onClick={()=>del.mutate(g.id)} className="text-slate-400 hover:text-red-500"><Trash2 size={15}/></button>
              </div>
            </div>
            {g.description && <p className="text-slate-500 text-sm">{g.description}</p>}
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div className="bg-violet-50 rounded-lg p-2 text-center">
                <p className="text-xs text-slate-500">Price</p>
                <p className="font-semibold text-violet-700">{formatCurrency(g.basePrice)}</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-2 text-center">
                <p className="text-xs text-slate-500">Capacity</p>
                <p className="font-semibold text-blue-700">{g.capacity}</p>
              </div>
              <div className="bg-emerald-50 rounded-lg p-2 text-center">
                <p className="text-xs text-slate-500">Duration</p>
                <p className="font-semibold text-emerald-700">{g.defaultDurationMinutes}m</p>
              </div>
            </div>
            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${g.active ? "bg-green-100 text-green-700":"bg-slate-100 text-slate-500"}`}>{g.active?"Active":"Inactive"}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
