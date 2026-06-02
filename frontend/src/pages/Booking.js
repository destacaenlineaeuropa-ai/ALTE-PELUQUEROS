import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Check, ArrowRight, Scissors, User, Calendar as CalIcon, Clock } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { api, formatApiErrorDetail } from "../lib/api";
import { toast } from "sonner";

const STEPS = ["Servicio", "Estilista", "Fecha & Hora", "Confirmación"];

function addMonths(d, n) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
function formatYMD(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function firstReservableMonth() {
  // Start at current month; if all upcoming days are Sunday or past, jump to next month
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  // Check if there is at least one future, non-Sunday day this month
  for (let d = today.getDate() + 1; d <= endOfMonth.getDate(); d++) {
    const dt = new Date(today.getFullYear(), today.getMonth(), d);
    if (dt.getDay() !== 0) return start;
  }
  return new Date(today.getFullYear(), today.getMonth() + 1, 1);
}

export default function Booking() {
  const [searchParams] = useSearchParams();
  const presetServiceId = searchParams.get("service");
  const [step, setStep] = useState(0);
  const [services, setServices] = useState([]);
  const [stylists, setStylists] = useState([]);
  const [service, setService] = useState(null);
  const [stylist, setStylist] = useState(null);
  const [monthCursor, setMonthCursor] = useState(firstReservableMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({ customer_name: "", customer_email: "", customer_phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    api.get("/services").then((r) => setServices(r.data || []));
    api.get("/stylists").then((r) => setStylists(r.data || []));
  }, []);

  // If we received a ?service=ID from landing, preselect it and jump to step 2 (stylist)
  useEffect(() => {
    if (presetServiceId && services.length > 0 && !service) {
      const found = services.find((s) => s.id === presetServiceId);
      if (found) {
        setService(found);
        setStep(1);
      }
    }
  }, [presetServiceId, services, service]);

  useEffect(() => {
    if (step === 2 && service && stylist && selectedDate) {
      setLoadingSlots(true);
      setSlots([]);
      setSlot(null);
      api
        .get("/availability", {
          params: { stylist_id: stylist.id, service_id: service.id, date: formatYMD(selectedDate) },
        })
        .then((r) => setSlots(r.data.slots || []))
        .catch(() => setSlots([]))
        .finally(() => setLoadingSlots(false));
    }
  }, [step, service, stylist, selectedDate]);

  const days = useMemo(() => buildMonth(monthCursor), [monthCursor]);

  const canNext = () => {
    if (step === 0) return !!service;
    if (step === 1) return !!stylist;
    if (step === 2) return !!selectedDate && !!slot;
    return true;
  };

  const submit = async () => {
    if (!form.customer_name || !form.customer_email || !form.customer_phone) {
      toast.error("Por favor completa todos los campos obligatorios.");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/bookings", {
        service_id: service.id,
        stylist_id: stylist.id,
        date: formatYMD(selectedDate),
        time: slot,
        ...form,
      });
      setConfirmation(data);
      setStep(4);
      toast.success("¡Reserva confirmada!");
    } catch (e) {
      toast.error(formatApiErrorDetail(e.response?.data?.detail) || "No pudimos completar la reserva.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grain min-h-screen bg-ink-950 text-bone">
      <Navbar />

      <section className="pt-32 pb-12 border-b border-ink-700">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="label-overline mb-3">Reserva tu cita</div>
          <h1 className="heading-display text-4xl md:text-6xl mb-8">Cuatro pasos. Una experiencia.</h1>

          {/* Steps indicator */}
          <div className="flex flex-wrap gap-2 md:gap-6">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-3" data-testid={`step-indicator-${i}`}>
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${
                    i < step ? "bg-gold text-black" : i === step ? "border border-gold text-gold" : "border border-ink-600 text-ash"
                  }`}
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span className={`text-xs uppercase tracking-widest2 ${i === step ? "text-bone" : "text-ash"}`}>{s}</span>
                {i < STEPS.length - 1 && <div className="hidden md:block w-10 h-px bg-ink-600" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          {/* STEP 0: Service */}
          {step === 0 && (
            <div data-testid="booking-step-service">
              <h2 className="font-display text-3xl mb-8">¿Qué te apetece hoy?</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((s) => (
                  <button
                    key={s.id}
                    data-testid={`booking-service-${s.id}`}
                    onClick={() => setService(s)}
                    className={`text-left border p-5 transition-all duration-300 ${
                      service?.id === s.id ? "border-gold bg-gold/5" : "border-ink-600 bg-ink-800 hover:border-gold/50"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Scissors size={18} className="text-gold" />
                      <span className="text-gold font-display text-lg">{s.price.toFixed(0)}€</span>
                    </div>
                    <h3 className="font-display text-xl mb-2">{s.name}</h3>
                    <p className="text-xs text-ash line-clamp-2 mb-3">{s.description}</p>
                    <div className="text-[0.65rem] uppercase tracking-widest2 text-ash flex items-center gap-2">
                      <Clock size={12} /> {s.duration_minutes} min · {s.category}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1: Stylist */}
          {step === 1 && (
            <div data-testid="booking-step-stylist">
              <h2 className="font-display text-3xl mb-8">Elige a tu estilista</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stylists.map((sty) => (
                  <button
                    key={sty.id}
                    data-testid={`booking-stylist-${sty.id}`}
                    onClick={() => setStylist(sty)}
                    className={`text-left border transition-all duration-300 ${
                      stylist?.id === sty.id ? "border-gold" : "border-ink-600 hover:border-gold/50"
                    }`}
                  >
                    <div className="aspect-square overflow-hidden bg-ink-900">
                      {sty.image_url && <img src={sty.image_url} alt={sty.name} className="w-full h-full object-cover" />}
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-lg">{sty.name}</h3>
                      <div className="label-overline mt-1">{sty.role}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: Date + slots */}
          {step === 2 && (
            <div className="grid md:grid-cols-12 gap-8" data-testid="booking-step-datetime">
              <div className="md:col-span-7">
                <h2 className="font-display text-3xl mb-6">Selecciona la fecha</h2>
                <div className="border border-ink-700 bg-ink-800 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <button
                      data-testid="cal-prev-month"
                      onClick={() => setMonthCursor(addMonths(monthCursor, -1))}
                      className="text-ash hover:text-gold p-2"
                      aria-label="Mes anterior"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <div className="font-display text-xl capitalize">
                      {monthCursor.toLocaleDateString("es-ES", { month: "long", year: "numeric" })}
                    </div>
                    <button
                      data-testid="cal-next-month"
                      onClick={() => setMonthCursor(addMonths(monthCursor, 1))}
                      className="text-ash hover:text-gold p-2"
                      aria-label="Mes siguiente"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                  <div className="grid grid-cols-7 text-center text-[0.65rem] uppercase tracking-widest2 text-ash mb-2">
                    {["L", "M", "X", "J", "V", "S", "D"].map((d) => (
                      <div key={d} className="py-1">{d}</div>
                    ))}
                  </div>
                  <div className="calendar-grid">
                    {days.map((d, idx) => {
                      if (!d) return <div key={idx} />;
                      const isPast = stripTime(d) < stripTime(new Date());
                      const isSunday = d.getDay() === 0;
                      const disabled = isPast || isSunday;
                      const selected = selectedDate && formatYMD(selectedDate) === formatYMD(d);
                      const isToday = formatYMD(d) === formatYMD(new Date());
                      return (
                        <div
                          key={idx}
                          data-testid={`cal-day-${formatYMD(d)}`}
                          onClick={() => !disabled && setSelectedDate(d)}
                          className={`calendar-day ${disabled ? "disabled" : ""} ${selected ? "selected" : ""} ${isToday ? "today" : ""}`}
                        >
                          {d.getDate()}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="md:col-span-5">
                <h3 className="font-display text-2xl mb-6">Horas disponibles</h3>
                {!selectedDate && <p className="text-ash text-sm">Selecciona una fecha en el calendario.</p>}
                {selectedDate && loadingSlots && <p className="text-ash">Buscando huecos…</p>}
                {selectedDate && !loadingSlots && slots.length === 0 && (
                  <p className="text-ash text-sm">No hay disponibilidad para ese día. Prueba otra fecha.</p>
                )}
                <div className="grid grid-cols-3 gap-2">
                  {slots.map((s) => (
                    <button
                      key={s}
                      data-testid={`slot-${s}`}
                      onClick={() => setSlot(s)}
                      className={`slot-btn ${slot === s ? "active" : ""}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Form */}
          {step === 3 && (
            <div className="grid md:grid-cols-12 gap-10" data-testid="booking-step-form">
              <div className="md:col-span-7 space-y-5">
                <h2 className="font-display text-3xl mb-2">Tus datos</h2>
                <p className="text-ash text-sm mb-4">Sólo necesitamos esta información para confirmar tu cita.</p>
                <div className="space-y-4">
                  <div>
                    <label className="label-overline block mb-2">Nombre completo</label>
                    <input
                      data-testid="form-name"
                      className="input-dark"
                      value={form.customer_name}
                      onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                      placeholder="Tu nombre"
                    />
                  </div>
                  <div>
                    <label className="label-overline block mb-2">Email</label>
                    <input
                      data-testid="form-email"
                      type="email"
                      className="input-dark"
                      value={form.customer_email}
                      onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                      placeholder="tu@email.com"
                    />
                  </div>
                  <div>
                    <label className="label-overline block mb-2">Teléfono</label>
                    <input
                      data-testid="form-phone"
                      className="input-dark"
                      value={form.customer_phone}
                      onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                      placeholder="+34 600 000 000"
                    />
                  </div>
                  <div>
                    <label className="label-overline block mb-2">Notas (opcional)</label>
                    <textarea
                      data-testid="form-notes"
                      className="input-dark"
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Preferencias, alergias…"
                    />
                  </div>
                </div>
              </div>

              <aside className="md:col-span-5 bg-ink-800 border border-ink-700 p-6 h-fit">
                <div className="label-overline mb-4">Resumen</div>
                <div className="space-y-4 text-sm">
                  <SummaryRow icon={<Scissors size={14} />} label="Servicio" value={service?.name} />
                  <SummaryRow icon={<User size={14} />} label="Estilista" value={stylist?.name} />
                  <SummaryRow
                    icon={<CalIcon size={14} />}
                    label="Fecha"
                    value={selectedDate ? selectedDate.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }) : ""}
                  />
                  <SummaryRow icon={<Clock size={14} />} label="Hora" value={slot} />
                  <div className="border-t border-ink-700 pt-4 flex items-center justify-between">
                    <span className="text-ash text-xs uppercase tracking-widest2">Total</span>
                    <span className="font-display text-2xl text-gold">{service?.price?.toFixed(0)}€</span>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* STEP 4: Success */}
          {step === 4 && confirmation && (
            <div className="text-center py-12" data-testid="booking-success">
              <div className="w-16 h-16 mx-auto bg-gold text-black flex items-center justify-center mb-6 rounded-2xl">
                <Check size={28} />
              </div>
              <h2 className="font-display text-4xl mb-3">¡Reserva confirmada!</h2>
              <p className="text-ash max-w-lg mx-auto mb-8">
                Te esperamos el <strong className="text-bone">{confirmation.date}</strong> a las{" "}
                <strong className="text-bone">{confirmation.time}</strong> para tu sesión de{" "}
                <strong className="text-gold">{confirmation.service_name}</strong> con{" "}
                <strong className="text-bone">{confirmation.stylist_name}</strong>.
              </p>
              <div className="max-w-md mx-auto bg-ink-800 border border-ink-700 p-6 text-left space-y-3 mb-8">
                <Row label="Código" value={confirmation.id?.slice(-8).toUpperCase()} />
                <Row label="Importe" value={`${confirmation.service_price?.toFixed(0)}€`} />
                <Row label="Estado" value={"Confirmada"} valueClass="text-gold" />
              </div>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link to="/" className="btn-ghost">Volver al inicio</Link>
                <button
                  onClick={() => {
                    setStep(0);
                    setService(null);
                    setStylist(null);
                    setSelectedDate(null);
                    setSlot(null);
                    setConfirmation(null);
                    setForm({ customer_name: "", customer_email: "", customer_phone: "", notes: "" });
                  }}
                  className="btn-gold"
                >
                  Nueva reserva <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Navigation */}
          {step < 4 && (
            <div className="mt-12 flex items-center justify-between border-t border-ink-700 pt-8">
              <button
                data-testid="booking-back-btn"
                onClick={() => setStep(Math.max(0, step - 1))}
                disabled={step === 0}
                className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={14} /> Atrás
              </button>
              {step < 3 ? (
                <button
                  data-testid="booking-next-btn"
                  onClick={() => canNext() && setStep(step + 1)}
                  disabled={!canNext()}
                  className="btn-gold disabled:opacity-40"
                >
                  Continuar <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  data-testid="booking-submit-btn"
                  onClick={submit}
                  disabled={submitting}
                  className="btn-gold"
                >
                  {submitting ? "Reservando…" : "Confirmar Reserva"} <ArrowRight size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Row({ label, value, valueClass = "" }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-ash text-xs uppercase tracking-widest2">{label}</span>
      <span className={`text-bone ${valueClass}`}>{value}</span>
    </div>
  );
}

function SummaryRow({ icon, label, value }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-center gap-2 text-ash text-xs uppercase tracking-widest2">
        <span className="text-gold">{icon}</span> {label}
      </div>
      <div className="text-bone text-sm text-right">{value || "—"}</div>
    </div>
  );
}

function stripTime(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

function buildMonth(monthCursor) {
  const first = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1);
  const last = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 0);
  // Monday-first: shift Sunday(0) to 6, others to weekday-1
  const startOffset = (first.getDay() + 6) % 7;
  const days = [];
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(monthCursor.getFullYear(), monthCursor.getMonth(), d));
  }
  while (days.length % 7 !== 0) days.push(null);
  return days;
}
