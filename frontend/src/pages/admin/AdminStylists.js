import React, { useEffect, useState } from "react";
import { api, formatApiErrorDetail } from "../../lib/api";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";

const EMPTY = { name: "", role: "Estilista", bio: "", image_url: "", specialties: [], active: true };

export default function AdminStylists() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [specInput, setSpecInput] = useState("");

  const fetchAll = async () => {
    try {
      const { data } = await api.get("/admin/stylists");
      setItems(data);
    } catch (e) {
      toast.error("Error al cargar estilistas");
    }
  };
  useEffect(() => { fetchAll(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...editing, specialties: editing.specialties || [] };
      if (editing.id) {
        const id = editing.id;
        delete payload.id;
        delete payload.created_at;
        await api.put(`/admin/stylists/${id}`, payload);
        toast.success("Estilista actualizado");
      } else {
        await api.post("/admin/stylists", payload);
        toast.success("Estilista creado");
      }
      setEditing(null);
      fetchAll();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Error");
    }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar estilista?")) return;
    await api.delete(`/admin/stylists/${id}`);
    toast.success("Eliminado");
    fetchAll();
  };

  const addSpec = () => {
    const v = specInput.trim();
    if (!v) return;
    setEditing({ ...editing, specialties: [...(editing.specialties || []), v] });
    setSpecInput("");
  };

  return (
    <div className="space-y-6" data-testid="admin-stylists-page">
      <header className="flex items-end justify-between flex-wrap gap-4 border-b border-ink-700 pb-6">
        <div>
          <div className="label-overline mb-2">Equipo</div>
          <h1 className="heading-display text-4xl">Estilistas</h1>
        </div>
        <button data-testid="add-stylist-btn" onClick={() => setEditing({ ...EMPTY })} className="btn-gold">
          <Plus size={14} /> Nuevo estilista
        </button>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((s) => (
          <div key={s.id} className="bg-ink-800 border border-ink-700" data-testid={`stylist-row-${s.id}`}>
            <div className="aspect-[3/4] bg-ink-900 overflow-hidden">
              {s.image_url && <img src={s.image_url} alt={s.name} className="w-full h-full object-cover" />}
            </div>
            <div className="p-4 space-y-2">
              <h3 className="font-display text-lg">{s.name}</h3>
              <div className="label-overline">{s.role}</div>
              <p className="text-xs text-ash line-clamp-2">{s.bio}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {(s.specialties || []).map((sp) => (
                  <span key={sp} className="text-[0.65rem] uppercase tracking-widest2 px-2 py-1 border border-ink-600 text-ash">{sp}</span>
                ))}
              </div>
              <div className="flex justify-between pt-2 border-t border-ink-700">
                <button onClick={() => setEditing({ ...s })} className="text-ash hover:text-gold text-xs flex items-center gap-1" data-testid={`edit-stylist-${s.id}`}>
                  <Pencil size={12}/> Editar
                </button>
                <button onClick={() => del(s.id)} className="text-ash hover:text-red-400 text-xs flex items-center gap-1" data-testid={`del-stylist-${s.id}`}>
                  <Trash2 size={12}/> Eliminar
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={() => setEditing(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={save} className="modal-card bg-ink-900 border border-ink-700 w-full max-w-2xl p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">{editing.id ? "Editar estilista" : "Nuevo estilista"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-ash"><X size={18}/></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nombre" required>
                <input className="input-dark" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
              </Field>
              <Field label="Rol">
                <input className="input-dark" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="URL imagen">
                  <input className="input-dark" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Bio">
                  <textarea rows={3} className="input-dark" value={editing.bio} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <span className="label-overline">Especialidades</span>
                <div className="flex flex-wrap gap-2 mt-2 mb-2">
                  {(editing.specialties || []).map((sp, idx) => (
                    <span key={idx} className="text-xs uppercase tracking-widest2 px-2 py-1 border border-ink-600 text-ash flex items-center gap-2">
                      {sp}
                      <button type="button" onClick={() => setEditing({ ...editing, specialties: editing.specialties.filter((_, i) => i !== idx) })} className="hover:text-red-400">×</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input className="input-dark flex-1" value={specInput} onChange={(e) => setSpecInput(e.target.value)} placeholder="Añadir especialidad" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSpec())} />
                  <button type="button" onClick={addSpec} className="btn-ghost">Añadir</button>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={!!editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="accent-[#C5A880]"/> Activo
              </label>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-ink-700">
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancelar</button>
              <button type="submit" className="btn-gold">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block space-y-2">
      <span className="label-overline">{label}{required && <span className="text-gold ml-1">*</span>}</span>
      {children}
    </label>
  );
}
