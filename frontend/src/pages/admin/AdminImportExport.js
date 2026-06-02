import React, { useRef, useState } from "react";
import { api, API_BASE, formatApiErrorDetail } from "../../lib/api";
import { Download, Upload, Package, Users, Calendar, BarChart3, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

const AREAS = [
  { key: "products", label: "Inventario", icon: Package, desc: "Productos del salón" },
  { key: "clients", label: "Clientes", icon: Users, desc: "Lista de clientes registrados" },
  { key: "bookings", label: "Reservas", icon: Calendar, desc: "Historial de reservaciones" },
  { key: "visits", label: "Tráfico", icon: BarChart3, desc: "Reportes de visitas a la web" },
];

export default function AdminImportExport() {
  return (
    <div className="space-y-8" data-testid="admin-import-export-page">
      <header className="border-b border-ink-700 pb-6">
        <div className="label-overline mb-2">Datos masivos</div>
        <h1 className="heading-display text-4xl">Importar / Exportar</h1>
        <p className="text-ash text-sm mt-3 max-w-2xl">
          Gestiona datos masivos en formato CSV/Excel para las 4 áreas clave del salón. La exportación incluye todos los registros actuales.
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-6">
        {AREAS.map((a) => <AreaCard key={a.key} area={a} />)}
      </div>

      <section className="bg-ink-800 border border-ink-700 p-6">
        <div className="flex items-start gap-3">
          <FileSpreadsheet className="text-gold mt-1" size={20} />
          <div>
            <h3 className="font-display text-xl mb-2">Formato esperado</h3>
            <p className="text-ash text-sm">
              Exporta primero un CSV para ver las columnas esperadas. Para importar puedes usar CSV o XLSX. Los registros con email
              ya existente (en clientes) serán actualizados en lugar de duplicados.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function AreaCard({ area }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const onExport = async () => {
    try {
      setBusy(true);
      const token = localStorage.getItem("alte_token");
      const res = await fetch(`${API_BASE}/admin/export/${area.key}`, {
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${area.key}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exportación de ${area.label} completada`);
    } catch (e) {
      toast.error("Error al exportar");
    } finally {
      setBusy(false);
    }
  };

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { data } = await api.post(`/admin/import/${area.key}`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success(`Importados ${data.inserted} registros en ${area.label}`);
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Error al importar");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="bg-ink-800 border border-ink-700 p-6 space-y-5 lift" data-testid={`area-card-${area.key}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gold/10 border border-gold/30 flex items-center justify-center">
          <area.icon size={18} className="text-gold" />
        </div>
        <div>
          <h3 className="font-display text-xl">{area.label}</h3>
          <p className="text-xs text-ash">{area.desc}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          data-testid={`export-${area.key}-btn`}
          onClick={onExport}
          disabled={busy}
          className="flex items-center justify-center gap-2 px-4 py-3 border border-gold text-gold text-xs uppercase tracking-widest2 hover:bg-gold/10 transition-colors disabled:opacity-40"
        >
          <Download size={14} /> Exportar
        </button>
        <button
          data-testid={`import-${area.key}-btn`}
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-gold text-black text-xs uppercase tracking-widest2 hover:bg-gold-light transition-colors disabled:opacity-40 font-semibold"
        >
          <Upload size={14} /> Importar
        </button>
        <input ref={fileRef} type="file" accept=".csv,.xlsx,.xls" onChange={onImport} className="hidden" />
      </div>
    </div>
  );
}
