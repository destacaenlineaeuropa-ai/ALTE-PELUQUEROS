import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function AdminLogin() {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && user.role === "admin") {
      navigate("/admin", { replace: true });
    }
  }, [user, loading, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (res.ok) {
      navigate("/admin", { replace: true });
    } else {
      setErr(res.error || "No se pudo iniciar sesión");
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-ink-950" data-testid="admin-login-page">
      <div className="hidden md:block relative">
        <div className="hero-bg absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-br from-black/60 to-black/90" />
        <div className="relative h-full flex flex-col justify-between p-12 z-10">
          <div>
            <div className="font-display text-3xl text-bone">ALTE</div>
            <div className="label-overline mt-1">Área Privada</div>
          </div>
          <div>
            <h1 className="heading-display text-5xl text-bone leading-tight">
              Panel de gestión
              <br />
              <span className="text-gold italic">en silencio.</span>
            </h1>
            <p className="text-ash mt-4 max-w-sm">Gestiona servicios, inventario, reservas y datos sin interrupciones.</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-8 md:p-16 grain">
        <form onSubmit={onSubmit} className="w-full max-w-md space-y-8" data-testid="admin-login-form">
          <div>
            <div className="label-overline mb-3 flex items-center gap-2">
              <Lock size={12} /> Acceso administrador
            </div>
            <h2 className="heading-display text-4xl">Bienvenido</h2>
            <p className="text-ash text-sm mt-2">Introduce tus credenciales para continuar.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="label-overline block mb-2">Email</label>
              <input
                data-testid="login-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-dark"
                placeholder="admin@altepeluqueros.es"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="label-overline block mb-2">Contraseña</label>
              <input
                data-testid="login-password-input"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-dark"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
          </div>

          {err && (
            <div className="border border-red-900 bg-red-900/20 text-red-300 px-4 py-3 text-sm" data-testid="login-error">
              {err}
            </div>
          )}

          <button
            data-testid="login-submit-btn"
            type="submit"
            disabled={submitting}
            className="btn-gold w-full justify-center"
          >
            {submitting ? "Entrando…" : "Acceder"} <ArrowRight size={14} />
          </button>

          <div className="text-xs text-ash text-center">
            <a href="/" className="hover:text-gold">← Volver al sitio</a>
          </div>
        </form>
      </div>
    </div>
  );
}
