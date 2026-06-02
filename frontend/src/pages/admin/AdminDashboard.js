import React, { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { TrendingUp, Calendar, Users, Eye, AlertTriangle, Euro } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  Legend,
} from "recharts";

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [series, setSeries] = useState([]);
  const [topServices, setTopServices] = useState([]);

  useEffect(() => {
    api.get("/admin/analytics/summary").then((r) => setSummary(r.data));
    api.get("/admin/analytics/timeseries", { params: { days: 14 } }).then((r) => setSeries(r.data || []));
    api.get("/admin/analytics/top-services").then((r) => setTopServices(r.data || []));
  }, []);

  return (
    <div className="space-y-8" data-testid="admin-dashboard">
      <header className="flex items-end justify-between flex-wrap gap-4 border-b border-ink-700 pb-6">
        <div>
          <div className="label-overline mb-2">Centro de datos</div>
          <h1 className="heading-display text-4xl">Visión general</h1>
        </div>
        <div className="text-xs text-ash">
          Actualizado: {new Date().toLocaleString("es-ES")}
        </div>
      </header>

      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4" data-testid="kpi-grid">
        <KPI icon={<Eye size={16} />} label="Visitas (total)" value={summary?.visits_total ?? "—"} sub={`${summary?.visits_week ?? 0} esta semana`} testid="kpi-visits" />
        <KPI icon={<Calendar size={16} />} label="Reservas" value={summary?.bookings_total ?? "—"} sub={`${summary?.bookings_week ?? 0} esta semana`} testid="kpi-bookings" />
        <KPI icon={<Users size={16} />} label="Clientes" value={summary?.clients_total ?? "—"} testid="kpi-clients" />
        <KPI icon={<TrendingUp size={16} />} label="Conversión" value={`${summary?.conversion_rate ?? 0}%`} testid="kpi-conversion" />
        <KPI icon={<Euro size={16} />} label="Facturación" value={`${(summary?.revenue_total ?? 0).toFixed(0)}€`} testid="kpi-revenue" />
        <KPI icon={<AlertTriangle size={16} />} label="Stock bajo" value={summary?.low_stock_count ?? 0} highlight={(summary?.low_stock_count ?? 0) > 0} testid="kpi-lowstock" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-ink-800 border border-ink-700 p-6" data-testid="chart-timeseries">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="label-overline mb-1">Últimos 14 días</div>
              <h3 className="font-display text-xl">Tráfico web vs Reservas</h3>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="grad-visits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C5A880" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#C5A880" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="grad-bookings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F4F4F5" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#F4F4F5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis dataKey="date" stroke="#525252" tick={{ fontSize: 11 }} />
                <YAxis stroke="#525252" tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "#0A0A0A", border: "1px solid #333", color: "#F4F4F5" }}
                  cursor={{ stroke: "#C5A880", strokeOpacity: 0.3 }}
                />
                <Legend wrapperStyle={{ color: "#A1A1AA", fontSize: 12 }} />
                <Area type="monotone" dataKey="visits" stroke="#C5A880" fill="url(#grad-visits)" name="Visitas" strokeWidth={2} />
                <Area type="monotone" dataKey="bookings" stroke="#F4F4F5" fill="url(#grad-bookings)" name="Reservas" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-ink-800 border border-ink-700 p-6" data-testid="chart-top-services">
          <div className="mb-6">
            <div className="label-overline mb-1">Top servicios</div>
            <h3 className="font-display text-xl">Más reservados</h3>
          </div>
          <div className="h-72">
            {topServices.length === 0 ? (
              <div className="text-ash text-sm flex items-center justify-center h-full">Sin datos aún</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topServices} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis type="number" stroke="#525252" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" stroke="#A1A1AA" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip contentStyle={{ background: "#0A0A0A", border: "1px solid #333", color: "#F4F4F5" }} />
                  <Bar dataKey="count" fill="#C5A880" name="Reservas" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>
      </div>

      <section className="bg-ink-800 border border-ink-700 p-6">
        <div className="mb-4">
          <div className="label-overline mb-1">Visión rápida</div>
          <h3 className="font-display text-xl">Salud del salón</h3>
        </div>
        <div className="grid md:grid-cols-3 gap-6 text-sm">
          <div className="border border-ink-700 p-4">
            <div className="label-overline mb-2">Reservas confirmadas</div>
            <div className="font-display text-3xl text-gold">{summary?.bookings_confirmed ?? 0}</div>
          </div>
          <div className="border border-ink-700 p-4">
            <div className="label-overline mb-2">Visitas mes</div>
            <div className="font-display text-3xl text-bone">{summary?.visits_month ?? 0}</div>
          </div>
          <div className="border border-ink-700 p-4">
            <div className="label-overline mb-2">Productos críticos</div>
            <div className="font-display text-3xl text-bone">{summary?.low_stock_count ?? 0}</div>
          </div>
        </div>
      </section>
    </div>
  );
}

function KPI({ icon, label, value, sub, highlight, testid }) {
  return (
    <div
      data-testid={testid}
      className={`bg-ink-800 border ${highlight ? "border-gold" : "border-ink-700"} p-5 space-y-2`}
    >
      <div className="flex items-center justify-between text-ash">
        <span className="text-gold">{icon}</span>
        <span className="text-[0.65rem] uppercase tracking-widest2">{label}</span>
      </div>
      <div className="font-display text-3xl text-bone">{value}</div>
      {sub && <div className="text-xs text-ash">{sub}</div>}
    </div>
  );
}
