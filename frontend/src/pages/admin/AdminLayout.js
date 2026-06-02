import React from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Scissors, Users, Package, Calendar, UserCircle, Database, LogOut } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const NAV = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard", end: true, testid: "nav-dashboard" },
  { to: "/admin/services", icon: Scissors, label: "Servicios (CMS)", testid: "nav-services" },
  { to: "/admin/stylists", icon: Users, label: "Estilistas", testid: "nav-stylists" },
  { to: "/admin/products", icon: Package, label: "Inventario", testid: "nav-products" },
  { to: "/admin/bookings", icon: Calendar, label: "Reservas", testid: "nav-bookings" },
  { to: "/admin/clients", icon: UserCircle, label: "Clientes", testid: "nav-clients" },
  { to: "/admin/import-export", icon: Database, label: "Importar / Exportar", testid: "nav-import-export" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-ink-950 text-bone flex" data-testid="admin-layout">
      <aside className="w-64 bg-black border-r border-ink-700 flex flex-col fixed h-screen" data-testid="admin-sidebar">
        <div className="p-6 border-b border-ink-700">
          <div className="font-display text-2xl text-bone">ALTE</div>
          <div className="label-overline mt-1">Panel Admin</div>
        </div>
        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              data-testid={n.testid}
              className={({ isActive }) => `sidebar-item ${isActive ? "active" : ""}`}
            >
              <n.icon size={16} /> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-ink-700">
          <div className="text-xs text-ash mb-3 truncate">{user?.email}</div>
          <button
            data-testid="admin-logout-btn"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-ink-600 text-ash hover:border-gold hover:text-gold transition-colors text-xs uppercase tracking-widest2"
          >
            <LogOut size={14} /> Cerrar sesión
          </button>
        </div>
      </aside>
      <main className="flex-1 ml-64 min-h-screen">
        <div className="p-8 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
