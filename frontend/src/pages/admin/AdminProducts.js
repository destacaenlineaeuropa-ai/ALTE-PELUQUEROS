import React, { useEffect, useState } from "react";
import { api, formatApiErrorDetail } from "../../lib/api";
import { Plus, Pencil, Trash2, X, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const EMPTY = { name: "", brand: "", description: "", price: 0, stock: 0, sku: "", image_url: "", low_stock_threshold: 5 };

export default function AdminProducts() {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);

  const fetchAll = async () => {
    try {
      const { data } = await api.get("/admin/products");
      setItems(data);
    } catch {
      toast.error("Error al cargar inventario");
    }
  };
  useEffect(() => { fetchAll(); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: editing.name,
        brand: editing.brand,
        description: editing.description,
        price: parseFloat(editing.price) || 0,
        stock: parseInt(editing.stock) || 0,
        sku: editing.sku,
        image_url: editing.image_url,
        low_stock_threshold: parseInt(editing.low_stock_threshold) || 5,
      };
      if (editing.id) {
        await api.put(`/admin/products/${editing.id}`, payload);
        toast.success("Producto actualizado");
      } else {
        await api.post("/admin/products", payload);
        toast.success("Producto creado");
      }
      setEditing(null);
      fetchAll();
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Error");
    }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar este producto?")) return;
    await api.delete(`/admin/products/${id}`);
    toast.success("Eliminado");
    fetchAll();
  };

  return (
    <div className="space-y-6" data-testid="admin-products-page">
      <header className="flex items-end justify-between flex-wrap gap-4 border-b border-ink-700 pb-6">
        <div>
          <div className="label-overline mb-2">Inventario</div>
          <h1 className="heading-display text-4xl">Productos del salón</h1>
        </div>
        <button data-testid="add-product-btn" onClick={() => setEditing({ ...EMPTY })} className="btn-gold"><Plus size={14}/> Nuevo producto</button>
      </header>

      <div className="bg-ink-800 border border-ink-700 overflow-x-auto">
        <table className="w-full text-sm" data-testid="products-table">
          <thead className="border-b border-ink-700">
            <tr className="text-ash">
              <th className="text-left py-3 px-4 label-overline">Producto</th>
              <th className="text-left py-3 px-4 label-overline">Marca</th>
              <th className="text-left py-3 px-4 label-overline">SKU</th>
              <th className="text-left py-3 px-4 label-overline">Precio</th>
              <th className="text-left py-3 px-4 label-overline">Stock</th>
              <th className="text-right py-3 px-4 label-overline">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.id} className="border-b border-ink-700 hover:bg-ink-700/30" data-testid={`product-row-${p.id}`}>
                <td className="py-3 px-4 flex items-center gap-3">
                  {p.image_url && <img src={p.image_url} alt={p.name} className="w-10 h-10 object-cover" />}
                  <span className="text-bone">{p.name}</span>
                </td>
                <td className="py-3 px-4 text-ash">{p.brand}</td>
                <td className="py-3 px-4 text-ash font-mono text-xs">{p.sku}</td>
                <td className="py-3 px-4 text-gold">{p.price.toFixed(2)}€</td>
                <td className="py-3 px-4">
                  <span className={`flex items-center gap-2 ${p.stock <= (p.low_stock_threshold || 5) ? "text-red-400" : "text-bone"}`}>
                    {p.stock <= (p.low_stock_threshold || 5) && <AlertTriangle size={14}/>} {p.stock}
                  </span>
                </td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button onClick={() => setEditing({ ...p })} className="text-ash hover:text-gold p-2" data-testid={`edit-product-${p.id}`}><Pencil size={14}/></button>
                  <button onClick={() => del(p.id)} className="text-ash hover:text-red-400 p-2" data-testid={`del-product-${p.id}`}><Trash2 size={14}/></button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="6" className="py-8 text-center text-ash">Sin productos</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={() => setEditing(null)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={save} className="modal-card bg-ink-900 border border-ink-700 w-full max-w-2xl p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">{editing.id ? "Editar producto" : "Nuevo producto"}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-ash"><X size={18}/></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nombre" required>
                <input className="input-dark" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
              </Field>
              <Field label="Marca">
                <input className="input-dark" value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })} />
              </Field>
              <Field label="SKU">
                <input className="input-dark" value={editing.sku} onChange={(e) => setEditing({ ...editing, sku: e.target.value })} />
              </Field>
              <Field label="Precio (€)" required>
                <input type="number" step="0.01" className="input-dark" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} required />
              </Field>
              <Field label="Stock">
                <input type="number" className="input-dark" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} />
              </Field>
              <Field label="Alerta stock bajo (<=)">
                <input type="number" className="input-dark" value={editing.low_stock_threshold} onChange={(e) => setEditing({ ...editing, low_stock_threshold: e.target.value })} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="URL imagen">
                  <input className="input-dark" value={editing.image_url} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Descripción">
                  <textarea rows={3} className="input-dark" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                </Field>
              </div>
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
