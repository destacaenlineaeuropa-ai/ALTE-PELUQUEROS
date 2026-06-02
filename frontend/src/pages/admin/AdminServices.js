import React, { useEffect, useState } from "react";
import { api, formatApiErrorDetail } from "../../lib/api";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";

const EMPTY = { name: "", description: "", price: 0, duration_minutes: 60, image_url: "", category: "General", active: true };

export default function AdminServices() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null); // null = closed, object = editing/creating
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/services");
      setItems(data);
    } catch (e) {
      toast.error("Error al cargar servicios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: editing.name,
        description: editing.description,
        price: parseFloat(editing.price) || 0,
        duration_minutes: parseInt(editing.duration_minutes) || 60,
        image_url: editing.image_url,
        category: editing.category,
        active: !!editing.active,
      };
      if (editing.id) {
        await api.put(`/admin/services/${editing.id}`, payload);
        toast.success("Servicio actualizado");
      } else {
        await api.post("/admin/services", payload);
        toast.success("Servicio creado");
      }
      setEditing(null);
      fetchAll();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Error al guardar");
    }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar este servicio?")) return;
    try {
      await api.delete(`/admin/services/${id}`);
      toast.success("Eliminado");
      fetchAll();
    } catch (e) {
      toast.error("No se pudo eliminar");
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-services-page">
      <header className="flex items-end justify-between flex-wrap gap-4 border-b border-ink-700 pb-6">
        <div>
          <div className="label-overline mb-2">CMS</div>
          <h1 className="heading-display text-4xl">Servicios</h1>
        </div>
        <button data-testid="add-service-btn" onClick={() => setEditing({ ...EMPTY })} className="btn-gold">
          <Plus size={14} /> Nuevo servicio
        </button>
      </header>

      <div className="bg-ink-800 border border-ink-700 overflow-x-auto">
        <table className="w-full text-sm" data-testid="services-table">
          <thead className="border-b border-ink-700">
            <tr className="text-ash">
              <th className="text-left py-3 px-4 label-overline">Imagen</th>
              <th className="text-left py-3 px-4 label-overline">Nombre</th>
              <th className="text-left py-3 px-4 label-overline">Categoría</th>
              <th className="text-left py-3 px-4 label-overline">Precio</th>
              <th className="text-left py-3 px-4 label-overline">Duración</th>
              <th className="text-left py-3 px-4 label-overline">Estado</th>
              <th className="text-right py-3 px-4 label-overline">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="py-8 text-center text-ash">Cargando…</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan="7" className="py-8 text-center text-ash">Sin servicios</td></tr>
            ) : (
              items.map((s) => (
                <tr key={s.id} className="border-b border-ink-700 hover:bg-ink-700/30" data-testid={`service-row-${s.id}`}>
                  <td className="py-3 px-4">
                    {s.image_url ? <img src={s.image_url} alt={s.name} className="w-14 h-10 object-cover" /> : <div className="w-14 h-10 bg-ink-900" />}
                  </td>
                  <td className="py-3 px-4 text-bone">{s.name}</td>
                  <td className="py-3 px-4 text-ash">{s.category}</td>
                  <td className="py-3 px-4 text-gold">{s.price.toFixed(2)}€</td>
                  <td className="py-3 px-4 text-ash">{s.duration_minutes} min</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs uppercase tracking-widest2 ${s.active ? "text-gold" : "text-ash"}`}>{s.active ? "Activo" : "Inactivo"}</span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button data-testid={`edit-service-${s.id}`} onClick={() => setEditing({ ...s })} className="text-ash hover:text-gold p-2"><Pencil size={14}/></button>
                    <button data-testid={`del-service-${s.id}`} onClick={() => del(s.id)} className="text-ash hover:text-red-400 p-2"><Trash2 size={14}/></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={() => setEditing(null)} data-testid="service-modal">
          <form onClick={(e) => e.stopPropagation()} onSubmit={save} className="modal-card bg-ink-900 border border-ink-700 w-full max-w-2xl p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">{editing.id ? "Editar servicio" : "Nuevo servicio"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-ash hover:text-bone"><X size={18}/></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nombre" required>
                <input data-testid="svc-name" className="input-dark" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
              </Field>
              <Field label="Categoría">
                <input className="input-dark" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              </Field>
              <Field label="Precio (€)" required>
                <input data-testid="svc-price" type="number" step="0.01" className="input-dark" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} required />
              </Field>
              <Field label="Duración (min)">
                <input type="number" className="input-dark" value={editing.duration_minutes} onChange={(e) => setEditing({ ...editing, duration_minutes: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="URL imagen">
                  <input className="input-dark" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} placeholder="https://…" />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Descripción">
                  <textarea className="input-dark" rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-sm text-bone">
                <input type="checkbox" checked={!!editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="accent-[#C5A880]"/>
                Activo
              </label>
            </div>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-ink-700">
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancelar</button>
              <button data-testid="svc-save-btn" type="submit" className="btn-gold">Guardar</button>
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
