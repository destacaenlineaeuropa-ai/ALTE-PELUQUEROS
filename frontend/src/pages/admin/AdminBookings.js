import React, { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { Trash2, Search } from "lucide-react";
import { toast } from "sonner";

const STATUSES = ["pending", "confirmed", "completed", "cancelled"];

export default function AdminBookings() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchAll = async () => {
    try {
      const { data } = await api.get("/admin/bookings");
      setItems(data);
    } catch {
      toast.error("Error");
    }
  };
  useEffect(() => { fetchAll(); }, []);

  const filtered = useMemo(() => {
    return items.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      const t = q.toLowerCase();
      return (
        (b.customer_name || "").toLowerCase().includes(t) ||
        (b.customer_email || "").toLowerCase().includes(t) ||
        (b.service_name || "").toLowerCase().includes(t) ||
        (b.stylist_name || "").toLowerCase().includes(t)
      );
    });
  }, [items, q, statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admin/bookings/${id}`, { status });
      toast.success("Estado actualizado");
      fetchAll();
    } catch {
      toast.error("Error al actualizar");
    }
  };

  const del = async (id) => {
    if (!window.confirm("¿Eliminar esta reserva?")) return;
    await api.delete(`/admin/bookings/${id}`);
    toast.success("Eliminada");
    fetchAll();
  };

  return (
    <div className="space-y-6" data-testid="admin-bookings-page">
      <header className="flex items-end justify-between flex-wrap gap-4 border-b border-ink-700 pb-6">
        <div>
          <div className="label-overline mb-2">Agenda</div>
          <h1 className="heading-display text-4xl">Reservas</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
            <input data-testid="bookings-search" className="input-dark pl-9" placeholder="Buscar cliente, servicio…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select data-testid="bookings-status-filter" className="input-dark" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">Todos los estados</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </header>

      <div className="bg-ink-800 border border-ink-700 overflow-x-auto">
        <table className="w-full text-sm" data-testid="bookings-table">
          <thead className="border-b border-ink-700">
            <tr className="text-ash">
              <th className="text-left py-3 px-4 label-overline">Fecha</th>
              <th className="text-left py-3 px-4 label-overline">Hora</th>
              <th className="text-left py-3 px-4 label-overline">Cliente</th>
              <th className="text-left py-3 px-4 label-overline">Servicio</th>
              <th className="text-left py-3 px-4 label-overline">Estilista</th>
              <th className="text-left py-3 px-4 label-overline">Precio</th>
              <th className="text-left py-3 px-4 label-overline">Estado</th>
              <th className="text-right py-3 px-4 label-overline">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-b border-ink-700 hover:bg-ink-700/30" data-testid={`booking-row-${b.id}`}>
                <td className="py-3 px-4 text-bone">{b.date}</td>
                <td className="py-3 px-4 text-bone">{b.time}</td>
                <td className="py-3 px-4">
                  <div className="text-bone">{b.customer_name}</div>
                  <div className="text-xs text-ash">{b.customer_email}</div>
                </td>
                <td className="py-3 px-4 text-ash">{b.service_name}</td>
                <td className="py-3 px-4 text-ash">{b.stylist_name}</td>
                <td className="py-3 px-4 text-gold">{(b.service_price || 0).toFixed(2)}€</td>
                <td className="py-3 px-4">
                  <select
                    data-testid={`status-select-${b.id}`}
                    className={`bg-transparent border text-xs uppercase tracking-widest2 px-2 py-1 ${
                      b.status === "confirmed" ? "border-gold text-gold" :
                      b.status === "completed" ? "border-green-700 text-green-400" :
                      b.status === "cancelled" ? "border-red-800 text-red-400" :
                      "border-ink-600 text-ash"
                    }`}
                    value={b.status}
                    onChange={(e) => updateStatus(b.id, e.target.value)}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
                <td className="py-3 px-4 text-right">
                  <button onClick={() => del(b.id)} className="text-ash hover:text-red-400 p-2" data-testid={`del-booking-${b.id}`}><Trash2 size={14}/></button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="8" className="py-8 text-center text-ash">Sin reservas</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
