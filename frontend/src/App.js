import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { api } from "./lib/api";
import Landing from "./pages/Landing";
import Booking from "./pages/Booking";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminServices from "./pages/admin/AdminServices";
import AdminStylists from "./pages/admin/AdminStylists";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminClients from "./pages/admin/AdminClients";
import AdminImportExport from "./pages/admin/AdminImportExport";
import CookieBanner from "./components/CookieBanner";
import WhatsAppButton from "./components/WhatsAppButton";
import ScrollToTop from "./components/ScrollToTop";
import { Toaster } from "sonner";
import "./App.css";

function VisitTracker() {
  const location = useLocation();
  useEffect(() => {
    // Only track on public pages
    if (location.pathname.startsWith("/admin")) return;
    const consent = localStorage.getItem("alte_cookie_consent");
    if (consent === "rejected") return;
    api
      .post("/visits", {
        path: location.pathname,
        referrer: document.referrer || "",
        user_agent: navigator.userAgent || "",
      })
      .catch(() => {});
  }, [location.pathname]);
  return null;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950 text-bone" data-testid="auth-loading">
        Cargando…
      </div>
    );
  }
  if (!user || user.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-center"
          theme="dark"
          toastOptions={{
            style: {
              background: "#1A1A1A",
              border: "1px solid #333",
              color: "#F4F4F5",
            },
          }}
        />
        <VisitTracker />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/reservar" element={<Booking />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/privacidad" element={<Privacy />} />
          <Route path="/terminos" element={<Terms />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="stylists" element={<AdminStylists />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="import-export" element={<AdminImportExport />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <CookieBanner />
        <WhatsAppButtonWrapper />
      </AuthProvider>
    </BrowserRouter>
  );
}

// Show WhatsApp button only on public pages (not admin)
function WhatsAppButtonWrapper() {
  const location = useLocation();
  if (location.pathname.startsWith("/admin")) return null;
  return <WhatsAppButton />;
}

export default App;
