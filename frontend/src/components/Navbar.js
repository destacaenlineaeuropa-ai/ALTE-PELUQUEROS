import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Phone, MapPin } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-testid="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-black/80 backdrop-blur-xl border-b border-white/10" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-5 flex items-center justify-between">
        <Link to="/" data-testid="nav-logo" className="flex items-baseline gap-2">
          <span className="font-display text-2xl tracking-widest text-bone">ALTE</span>
          <span className="text-[0.65rem] uppercase tracking-widest2 text-gold">Peluqueros</span>
        </Link>

        <nav className="hidden md:flex items-center gap-10">
          <a href="/#servicios" className="text-xs uppercase tracking-widest2 text-ash hover:text-bone transition-colors" data-testid="nav-services">
            Servicios
          </a>
          <a href="/#estilistas" className="text-xs uppercase tracking-widest2 text-ash hover:text-bone transition-colors" data-testid="nav-stylists">
            Estilistas
          </a>
          <Link to="/blog" className="text-xs uppercase tracking-widest2 text-ash hover:text-bone transition-colors" data-testid="nav-blog">
            Blog
          </Link>
          <a href="/#contacto" className="text-xs uppercase tracking-widest2 text-ash hover:text-bone transition-colors" data-testid="nav-contact">
            Contacto
          </a>
          <Link
            to="/reservar"
            data-testid="nav-book-btn"
            className="px-5 py-3 rounded-lg bg-gold text-black text-xs uppercase tracking-widest2 hover:bg-gold-light transition-colors font-semibold"
          >
            Reservar
          </Link>
        </nav>

        <button
          data-testid="mobile-menu-btn"
          className="md:hidden text-bone"
          onClick={() => setOpen(!open)}
          aria-label="Abrir menú"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="md:hidden bg-black/95 border-t border-ink-700 px-6 py-6 space-y-4">
          <a href="/#servicios" onClick={() => setOpen(false)} className="block text-bone uppercase tracking-widest2 text-sm">Servicios</a>
          <a href="/#estilistas" onClick={() => setOpen(false)} className="block text-bone uppercase tracking-widest2 text-sm">Estilistas</a>
          <Link to="/blog" onClick={() => setOpen(false)} className="block text-bone uppercase tracking-widest2 text-sm">Blog</Link>
          <a href="/#contacto" onClick={() => setOpen(false)} className="block text-bone uppercase tracking-widest2 text-sm">Contacto</a>
          <Link to="/reservar" onClick={() => setOpen(false)} className="block bg-gold text-black px-5 py-3 rounded-lg text-center text-xs uppercase tracking-widest2 font-semibold">Reservar Cita</Link>
          <div className="pt-4 border-t border-ink-700 space-y-2 text-ash text-sm">
            <a href="tel:+34913931694" className="flex items-center gap-2"><Phone size={14}/> 91 393 16 94</a>
            <div className="flex items-center gap-2"><MapPin size={14}/> San Blas-Canillejas, Madrid</div>
          </div>
        </div>
      )}
    </header>
  );
}
