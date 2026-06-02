import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Scissors, Sparkles, Award, Phone, MapPin } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AnimatedStats from "../components/AnimatedStats";
import { api } from "../lib/api";

export default function Landing() {
  const [services, setServices] = useState([]);
  const [stylists, setStylists] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/services").then((r) => setServices(r.data || [])).catch(() => {});
    api.get("/stylists").then((r) => setStylists(r.data || [])).catch(() => {});
  }, []);

  const goToBooking = (serviceId) => {
    navigate(`/reservar?service=${serviceId}`);
  };

  return (
    <div className="grain min-h-screen bg-ink-950 text-bone">
      <Navbar />

      {/* HERO */}
      <section className="hero-bg min-h-screen relative flex items-center pb-32" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full pt-32 pb-12 grid md:grid-cols-12 gap-10 items-end">
          <div className="md:col-span-8 space-y-8 reveal">
            <div className="flex items-center gap-4">
              <div className="divider-gold" />
              <span className="label-overline">San Blas-Canillejas · Madrid</span>
            </div>
            <h1 className="heading-display text-5xl md:text-7xl lg:text-8xl text-bone">
              El arte sutil
              <br />
              de <span className="italic text-gold font-normal">reinventarte</span>.
            </h1>
            <p className="text-ash text-lg md:text-xl max-w-xl font-light leading-relaxed">
              Alta peluquería con técnica francesa, color a medida y un cuidado meticuloso del detalle. Te recibimos en un
              espacio diseñado para devolverte el lujo del tiempo.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/reservar" className="btn-gold" data-testid="hero-book-btn">
                Reservar Cita <ArrowRight size={16} />
              </Link>
              <a href="#servicios" className="btn-ghost">
                Ver Servicios
              </a>
            </div>
          </div>

          <div className="md:col-span-4 reveal reveal-delay-2">
            <div className="border-l border-gold/40 pl-6 space-y-5">
              <div>
                <div className="label-overline mb-2">Hoy abierto</div>
                <div className="font-display text-3xl text-bone">10:00 – 20:00</div>
              </div>
              <div className="space-y-2 text-sm text-ash">
                <a href="tel:+34913931694" className="flex items-center gap-3 hover:text-gold transition-colors">
                  <Phone size={14} className="text-gold" /> 91 393 16 94
                </a>
                <div className="flex items-start gap-3">
                  <MapPin size={14} className="mt-1 text-gold" /> <span>C. Alegría de Oria, 51 — 28027</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip (separate section to avoid overlap) */}
      <AnimatedStats />

      {/* MANIFESTO */}
      <section className="texture-bg py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-4">
            <div className="label-overline mb-4">Manifiesto</div>
            <div className="divider-gold mb-6" />
            <h2 className="heading-display text-4xl md:text-5xl text-bone">
              Una peluquería para quienes lo entienden todo.
            </h2>
          </div>
          <div className="md:col-span-7 md:col-start-6 space-y-6 text-ash text-lg leading-relaxed">
            <p>
              En ALTE creemos que el cabello no es un accesorio: es un lenguaje. Cada cliente trae su propia historia y nuestra
              labor es traducirla en líneas, texturas y matices que parezcan haber estado siempre ahí.
            </p>
            <p>
              Trabajamos con marcas de referencia, formación continua y una obsesión casi artesanal por el detalle. El resultado:
              cabellos que no solo lucen bien — se sienten bien.
            </p>
          </div>
        </div>
      </section>

      {/* SERVICIOS */}
      <section id="servicios" className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid md:grid-cols-12 gap-6 items-end mb-14">
            <div className="md:col-span-7">
              <div className="label-overline mb-4">Servicios</div>
              <h2 className="heading-display text-4xl md:text-5xl">Cortes, color y rituales premium.</h2>
            </div>
            <div className="md:col-span-4 md:col-start-9 text-ash text-base">
              Una carta cuidadosamente seleccionada, ejecutada por estilistas con años de experiencia.
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="services-grid">
            {services.slice(0, 9).map((s, idx) => (
              <article
                key={s.id}
                role="button"
                tabIndex={0}
                onClick={() => goToBooking(s.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), goToBooking(s.id))}
                className={`group border border-ink-600 bg-ink-800 lift overflow-hidden rounded-2xl reveal reveal-delay-${(idx % 4) + 1} cursor-pointer focus:outline-none focus:border-gold`}
                data-testid={`service-card-${s.id}`}
                aria-label={`Reservar ${s.name}`}
              >
                <div className="aspect-[4/3] overflow-hidden bg-ink-900 relative">
                  {s.image_url ? (
                    <img
                      src={s.image_url}
                      alt={s.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-ink-600">
                      <Scissors />
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-end">
                    <span className="text-gold text-xs uppercase tracking-widest2 flex items-center gap-2">
                      Reservar <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <div className="label-overline">{s.category}</div>
                  <h3 className="font-display text-2xl text-bone">{s.name}</h3>
                  <p className="text-sm text-ash leading-relaxed line-clamp-2">{s.description}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-ink-700">
                    <span className="text-gold font-display text-xl">{s.price.toFixed(0)}€</span>
                    <span className="text-xs uppercase tracking-widest2 text-ash">{s.duration_minutes} min</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <Link to="/reservar" className="btn-gold" data-testid="services-book-btn">
              Reservar ahora <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* ESTILISTAS */}
      <section id="estilistas" className="bg-ink-900 py-24 md:py-32 border-y border-ink-700">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid md:grid-cols-12 gap-6 items-end mb-14">
            <div className="md:col-span-7">
              <div className="label-overline mb-4">El Equipo</div>
              <h2 className="heading-display text-4xl md:text-5xl">Manos que cuentan historias.</h2>
            </div>
            <div className="md:col-span-4 md:col-start-9 text-ash">
              Estilistas con trayectoria internacional y formación continua en las últimas técnicas de color y corte.
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stylists-grid">
            {stylists.map((sty, idx) => (
              <div
                key={sty.id}
                className={`bg-ink-800 border border-ink-700 lift overflow-hidden rounded-2xl reveal reveal-delay-${(idx % 4) + 1}`}
                data-testid={`stylist-card-${sty.id}`}
              >
                <div className="aspect-[3/4] overflow-hidden bg-ink-900">
                  {sty.image_url && (
                    <img src={sty.image_url} alt={sty.name} className="w-full h-full object-cover" loading="lazy" />
                  )}
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-display text-xl text-bone">{sty.name}</h3>
                  <div className="label-overline">{sty.role}</div>
                  <p className="text-sm text-ash line-clamp-3">{sty.bio}</p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {(sty.specialties || []).map((sp) => (
                      <span key={sp} className="text-[0.65rem] uppercase tracking-widest2 px-2 py-1 border border-ink-600 text-ash">
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VALORES BENTO */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid md:grid-cols-12 gap-6">
            <div className="md:col-span-5 bg-ink-800 border border-ink-700 rounded-2xl p-10 flex flex-col justify-between min-h-[260px]">
              <div className="space-y-3">
                <Award className="text-gold" size={28} />
                <h3 className="font-display text-3xl">Maestría artesanal</h3>
              </div>
              <p className="text-ash text-sm">Más de 20 años aplicando técnica avanzada en cada corte y color.</p>
            </div>
            <div className="md:col-span-7 bg-gold/10 border border-gold/30 rounded-2xl p-10 flex flex-col justify-between min-h-[260px]">
              <div className="space-y-3">
                <Sparkles className="text-gold" size={28} />
                <h3 className="font-display text-3xl text-bone">Productos de alta gama</h3>
              </div>
              <p className="text-ash text-sm max-w-md">
                Trabajamos exclusivamente con marcas premium: Kerastase, Moroccanoil, Schwarzkopf Professional.
              </p>
            </div>
            <div className="md:col-span-7 bg-ink-800 border border-ink-700 rounded-2xl p-10 flex flex-col justify-between min-h-[200px]">
              <div className="space-y-3">
                <Scissors className="text-gold" size={28} />
                <h3 className="font-display text-3xl">Diagnóstico personalizado</h3>
              </div>
              <p className="text-ash text-sm">Cada cita comienza con un análisis del cabello y un asesoramiento honesto.</p>
            </div>
            <div className="md:col-span-5 bg-ink-800 border border-ink-700 rounded-2xl p-10 flex flex-col justify-between min-h-[200px]">
              <div className="space-y-3">
                <MapPin className="text-gold" size={28} />
                <h3 className="font-display text-3xl">Madrid · San Blas</h3>
              </div>
              <p className="text-ash text-sm">A un paso del metro Las Musas. Reserva fácil y aparcamiento cercano.</p>
            </div>
          </div>
        </div>
      </section>

      {/* MAPA */}
      <section className="bg-ink-900 border-t border-ink-700">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-24 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-5 space-y-6">
            <div className="label-overline">Encuéntranos</div>
            <h2 className="heading-display text-4xl">Tu cita, a pocos pasos.</h2>
            <p className="text-ash">
              Estamos en C. Alegría de Oria, 51, San Blas-Canillejas, 28027 Madrid. Cerca de la estación de metro Las Musas y con
              zona azul.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://www.google.com/maps/place/Alte+Peluqueros/@40.4449658,-3.6385164,17z"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
                data-testid="open-maps-btn"
              >
                Abrir en Maps <ArrowRight size={16} />
              </a>
              <a href="tel:+34913931694" className="btn-ghost">
                <Phone size={14} /> Llamar
              </a>
            </div>
          </div>
          <div className="md:col-span-7">
            <div className="aspect-video border border-ink-700 rounded-2xl overflow-hidden">
              <iframe
                title="Mapa ALTE Peluqueros"
                src="https://www.google.com/maps?q=Alte+Peluqueros,+C.+Alegr%C3%ADa+de+Oria,+51,+28027+Madrid&output=embed"
                className="w-full h-full grayscale-[60%] contrast-110"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
