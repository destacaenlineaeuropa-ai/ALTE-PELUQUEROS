import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import posts from "../data/blogPosts";
import { Clock, ArrowRight, BookOpen } from "lucide-react";

function formatDate(d) {
  return new Date(d).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

export default function Blog() {
  const [featured, ...rest] = posts;

  return (
    <div className="grain min-h-screen bg-ink-950 text-bone" data-testid="blog-page">
      <Navbar />

      <section className="pt-32 pb-12 border-b border-ink-700">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-center gap-3 label-overline mb-4"><BookOpen size={14}/> Diario ALTE</div>
          <h1 className="heading-display text-4xl md:text-6xl lg:text-7xl">Cuaderno de estilo.</h1>
          <p className="text-ash mt-4 max-w-2xl">
            Técnicas, rituales y consejos de nuestras coloristas y estilistas. Pequeños artículos para entender el oficio detrás
            de cada servicio.
          </p>
        </div>
      </section>

      {/* FEATURED */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <Link
            to={`/blog/${featured.slug}`}
            data-testid={`blog-featured-${featured.slug}`}
            className="group block border border-ink-700 bg-ink-800 rounded-2xl overflow-hidden lift"
          >
            <div className="grid md:grid-cols-2">
              <div className="aspect-[4/3] md:aspect-auto overflow-hidden bg-ink-900">
                <img
                  src={featured.image}
                  alt={featured.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-8 md:p-12 flex flex-col justify-between gap-6">
                <div>
                  <div className="label-overline mb-4">Destacado · {featured.category}</div>
                  <h2 className="heading-display text-3xl md:text-5xl mb-4">{featured.title}</h2>
                  <p className="text-ash leading-relaxed">{featured.excerpt}</p>
                </div>
                <div className="flex items-center justify-between border-t border-ink-700 pt-4">
                  <div className="text-xs text-ash flex items-center gap-3">
                    <Clock size={12} /> {featured.readingTime} · {formatDate(featured.date)}
                  </div>
                  <span className="text-gold text-xs uppercase tracking-widest2 flex items-center gap-2 group-hover:gap-3 transition-all">
                    Leer artículo <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* GRID */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="label-overline mb-2">Todos los artículos</div>
              <h3 className="heading-display text-3xl">Explora por tema</h3>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="blog-grid">
            {rest.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                data-testid={`blog-card-${p.slug}`}
                className="group border border-ink-700 bg-ink-800 rounded-2xl overflow-hidden lift flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-ink-900">
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1 gap-3">
                  <div className="label-overline">{p.category}</div>
                  <h3 className="font-display text-xl text-bone leading-snug">{p.title}</h3>
                  <p className="text-sm text-ash line-clamp-3 flex-1">{p.excerpt}</p>
                  <div className="flex items-center justify-between pt-3 border-t border-ink-700 text-xs text-ash">
                    <span><Clock size={12} className="inline mr-1"/>{p.readingTime}</span>
                    <span className="text-gold">{formatDate(p.date)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
