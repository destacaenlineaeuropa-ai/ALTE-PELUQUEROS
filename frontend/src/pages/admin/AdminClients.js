import React, { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { Search, Mail, Phone } from "lucide-react";

export default function AdminClients() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    api.get("/admin/clients").then((r) => setItems(r.data || []));
  }, []);

  const filtered = useMemo(() => {
    if (!q) return items;
    const t = q.toLowerCase();
    return items.filter((c) => (c.name || "").toLowerCase().includes(t) || (c.email || "").toLowerCase().includes(t));
  }, [items, q]);

  return (
    <div className="space-y-6" data-testid="admin-clients-page">
      <header className="flex items-end justify-between flex-wrap gap-4 border-b border-ink-700 pb-6">
        <div>
          <div className="label-overline mb-2">CRM</div>
          <h1 className="heading-display text-4xl">Clientes registrados</h1>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash" />
          <input data-testid="clients-search" className="input-dark pl-9" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </header>

      <div className="bg-ink-800 border border-ink-700 overflow-x-auto">
        <table className="w-full text-sm" data-testid="clients-table">
          <thead className="border-b border-ink-700">
            <tr className="text-ash">
              <th className="text-left py-3 px-4 label-overline">Nombre</th>
              <th className="text-left py-3 px-4 label-overline">Email</th>
              <th className="text-left py-3 px-4 label-overline">Teléfono</th>
              <th className="text-left py-3 px-4 label-overline">Reservas</th>
              <th className="text-left py-3 px-4 label-overline">Registrado</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-ink-700 hover:bg-ink-700/30" data-testid={`client-row-${c.id}`}>
                <td className="py-3 px-4 text-bone">{c.name}</td>
                <td className="py-3 px-4 text-ash"><a className="hover:text-gold flex items-center gap-2" href={`mailto:${c.email}`}><Mail size={12}/>{c.email}</a></td>
                <td className="py-3 px-4 text-ash"><a className="hover:text-gold flex items-center gap-2" href={`tel:${c.phone}`}><Phone size={12}/>{c.phone}</a></td>
                <td className="py-3 px-4 text-gold">{c.bookings_count || 0}</td>
                <td className="py-3 px-4 text-ash">{c.created_at ? new Date(c.created_at).toLocaleDateString("es-ES") : "—"}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="5" className="py-8 text-center text-ash">Sin clientes</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
