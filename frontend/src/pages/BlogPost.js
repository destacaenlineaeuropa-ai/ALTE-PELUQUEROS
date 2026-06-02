import React from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import posts, { findPostBySlug } from "../data/blogPosts";
import { Clock, User, ChevronRight, ArrowRight, Calendar as CalIcon } from "lucide-react";

function formatDate(d) {
  return new Date(d).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = findPostBySlug(slug);
  if (!post) return <Navigate to="/blog" replace />;

  const related = posts.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div className="grain min-h-screen bg-ink-950 text-bone" data-testid="blog-post-page">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-10 border-b border-ink-700">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <div className="text-xs text-ash flex items-center gap-2 mb-6 flex-wrap">
            <Link to="/" className="hover:text-gold">Inicio</Link>
            <ChevronRight size={12} />
            <Link to="/blog" className="hover:text-gold">Blog</Link>
            <ChevronRight size={12} />
            <span className="text-bone">{post.category}</span>
          </div>
          <div className="label-overline mb-4">{post.category}</div>
          <h1 className="heading-display text-4xl md:text-6xl leading-tight">{post.title}</h1>
          <div className="mt-6 flex flex-wrap gap-5 text-xs text-ash">
            <span className="flex items-center gap-2"><User size={12}/> {post.author}</span>
            <span className="flex items-center gap-2"><CalIcon size={12}/> {formatDate(post.date)}</span>
            <span className="flex items-center gap-2"><Clock size={12}/> {post.readingTime} de lectura</span>
          </div>
        </div>
      </section>

      {/* Image */}
      <section className="py-10">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="aspect-[16/8] rounded-2xl overflow-hidden border border-ink-700 bg-ink-900">
            <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-16">
        <div className="max-w-3xl mx-auto px-6 md:px-12 space-y-10">
          <p className="text-xl text-bone font-light leading-relaxed border-l-2 border-gold pl-6 italic">
            {post.excerpt}
          </p>
          {post.content.map((section, idx) => (
            <div key={idx} className="space-y-3">
              <h2 className="heading-display text-2xl md:text-3xl text-bone">{section.heading}</h2>
              <p className="text-ash leading-relaxed text-base md:text-lg">{section.body}</p>
            </div>
          ))}

          {/* CTA */}
          <div className="mt-12 bg-ink-800 border border-ink-700 rounded-2xl p-8 md:p-10 text-center">
            <div className="label-overline mb-3">¿Listo para vivirlo?</div>
            <h3 className="heading-display text-3xl mb-4">Reserva una consulta personalizada</h3>
            <p className="text-ash mb-6 max-w-lg mx-auto">Charla con una de nuestras especialistas y diseña el servicio que mejor se adapta a tu cabello y estilo.</p>
            <Link to="/reservar" className="btn-gold">Reservar cita <ArrowRight size={16}/></Link>
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="pb-24 border-t border-ink-700 pt-16">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-8">
            <div className="label-overline mb-2">Sigue leyendo</div>
            <h3 className="heading-display text-3xl">Otros artículos</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {related.map((p) => (
              <Link
                key={p.slug}
                to={`/blog/${p.slug}`}
                className="group border border-ink-700 bg-ink-800 rounded-2xl overflow-hidden lift flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-ink-900">
                  <img src={p.image} alt={p.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
                </div>
                <div className="p-5 flex flex-col gap-2">
                  <div className="label-overline">{p.category}</div>
                  <h4 className="font-display text-lg text-bone leading-snug">{p.title}</h4>
                  <div className="text-xs text-ash flex items-center gap-2 pt-2"><Clock size={12}/> {p.readingTime}</div>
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
