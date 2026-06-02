import React, { useEffect, useState } from "react";
import { Settings, Check, X } from "lucide-react";

const STORAGE_KEY = "alte_cookie_consent";
const PREFS_KEY = "alte_cookie_prefs";

export default function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [prefs, setPrefs] = useState({ necessary: true, analytics: false, marketing: false });

  useEffect(() => {
    const consent = localStorage.getItem(STORAGE_KEY);
    if (!consent) {
      // Small delay so it doesn't pop instantly
      const t = setTimeout(() => setOpen(true), 800);
      return () => clearTimeout(t);
    }
    const saved = localStorage.getItem(PREFS_KEY);
    if (saved) {
      try { setPrefs(JSON.parse(saved)); } catch (e) {}
    }
  }, []);

  const acceptAll = () => {
    const all = { necessary: true, analytics: true, marketing: true };
    localStorage.setItem(STORAGE_KEY, "accepted");
    localStorage.setItem(PREFS_KEY, JSON.stringify(all));
    setPrefs(all);
    setOpen(false);
    setShowConfig(false);
  };
  const rejectAll = () => {
    const minimal = { necessary: true, analytics: false, marketing: false };
    localStorage.setItem(STORAGE_KEY, "rejected");
    localStorage.setItem(PREFS_KEY, JSON.stringify(minimal));
    setPrefs(minimal);
    setOpen(false);
    setShowConfig(false);
  };
  const savePrefs = () => {
    localStorage.setItem(STORAGE_KEY, "configured");
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    setOpen(false);
    setShowConfig(false);
  };

  if (!open) return null;

  return (
    <div
      data-testid="cookie-banner"
      className="fixed bottom-0 left-0 right-0 z-[100] bg-black/90 backdrop-blur-xl border-t border-gold/30 animate-fade-up"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-6">
        {!showConfig ? (
          <div className="flex flex-col md:flex-row gap-6 md:items-center md:justify-between">
            <div className="max-w-2xl">
              <div className="label-overline mb-2">Aviso de Cookies — RGPD / AEPD</div>
              <p className="text-sm text-bone leading-relaxed">
                Utilizamos cookies propias y de terceros para mejorar tu experiencia, analizar el tráfico y personalizar
                contenido. Puedes <strong className="text-gold">aceptar todas</strong>,{" "}
                <strong className="text-gold">rechazar las no esenciales</strong> o{" "}
                <strong className="text-gold">configurarlas</strong>. Más información en nuestra Política de Cookies.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <button
                data-testid="cookie-configure-btn"
                onClick={() => setShowConfig(true)}
                className="text-xs uppercase tracking-widest2 underline underline-offset-4 text-ash hover:text-bone transition-colors flex items-center gap-2"
              >
                <Settings size={14} /> Configurar
              </button>
              <button
                data-testid="cookie-reject-btn"
                onClick={rejectAll}
                className="px-5 py-3 rounded-lg border border-gold text-gold text-xs uppercase tracking-widest2 hover:bg-gold/10 transition-colors"
              >
                Rechazar
              </button>
              <button
                data-testid="cookie-accept-btn"
                onClick={acceptAll}
                className="px-5 py-3 rounded-lg bg-gold text-black text-xs uppercase tracking-widest2 hover:bg-gold-light transition-colors font-semibold"
              >
                Aceptar todas
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="label-overline mb-2">Configuración de cookies</div>
                <p className="text-sm text-ash">Selecciona qué categorías deseas habilitar.</p>
              </div>
              <button
                aria-label="Cerrar"
                onClick={() => setShowConfig(false)}
                className="text-ash hover:text-bone"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="border border-ink-600 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-bone font-medium text-sm">Necesarias</span>
                  <span className="text-xs text-gold uppercase tracking-widest2">Siempre activas</span>
                </div>
                <p className="text-xs text-ash">Imprescindibles para el funcionamiento de la web.</p>
              </div>
              <label className="border border-ink-600 rounded-xl p-4 cursor-pointer hover:border-gold/50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-bone font-medium text-sm">Analíticas</span>
                  <input
                    data-testid="cookie-pref-analytics"
                    type="checkbox"
                    checked={prefs.analytics}
                    onChange={(e) => setPrefs({ ...prefs, analytics: e.target.checked })}
                    className="accent-[#C5A880]"
                  />
                </div>
                <p className="text-xs text-ash">Métricas de tráfico para mejorar el servicio.</p>
              </label>
              <label className="border border-ink-600 rounded-xl p-4 cursor-pointer hover:border-gold/50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-bone font-medium text-sm">Marketing</span>
                  <input
                    data-testid="cookie-pref-marketing"
                    type="checkbox"
                    checked={prefs.marketing}
                    onChange={(e) => setPrefs({ ...prefs, marketing: e.target.checked })}
                    className="accent-[#C5A880]"
                  />
                </div>
                <p className="text-xs text-ash">Personalización y comunicaciones comerciales.</p>
              </label>
            </div>
            <div className="flex flex-wrap gap-3 justify-end">
              <button
                onClick={rejectAll}
                className="px-5 py-3 rounded-lg border border-ink-600 text-ash text-xs uppercase tracking-widest2 hover:border-bone hover:text-bone transition-colors"
              >
                Rechazar todas
              </button>
              <button
                data-testid="cookie-save-prefs-btn"
                onClick={savePrefs}
                className="px-5 py-3 rounded-lg bg-gold text-black text-xs uppercase tracking-widest2 hover:bg-gold-light transition-colors font-semibold flex items-center gap-2"
              >
                <Check size={14} /> Guardar selección
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
