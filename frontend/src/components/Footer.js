import React from "react";
import { Link } from "react-router-dom";
import { Phone, MapPin, Clock, Mail, Instagram, Facebook } from "lucide-react";

export default function Footer() {
  return (
    <footer id="contacto" data-testid="footer" className="bg-black border-t border-ink-700 mt-24">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-5">
          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl text-bone">ALTE</span>
            <span className="text-xs uppercase tracking-widest2 text-gold">Peluqueros</span>
          </div>
          <p className="text-ash text-sm leading-relaxed max-w-xs">
            Alta peluquería en el corazón de San Blas-Canillejas. Cortes, color y tratamientos premium con la mejor experiencia
            artesanal.
          </p>
          <div className="flex gap-4 pt-2">
            <a href="https://instagram.com" className="text-ash hover:text-gold transition-colors" aria-label="Instagram"><Instagram size={18}/></a>
            <a href="https://facebook.com" className="text-ash hover:text-gold transition-colors" aria-label="Facebook"><Facebook size={18}/></a>
          </div>
        </div>

        <div className="md:col-span-3 space-y-4">
          <div className="label-overline">Contacto</div>
          <ul className="space-y-3 text-sm text-bone">
            <li className="flex items-start gap-3"><MapPin size={16} className="mt-0.5 text-gold"/><span>C. Alegría de Oria, 51<br/>28027 Madrid</span></li>
            <li><a href="tel:+34913931694" className="flex items-center gap-3 hover:text-gold transition-colors" data-testid="footer-phone"><Phone size={16} className="text-gold"/>91 393 16 94</a></li>
            <li><a href="mailto:hola@altepeluqueros.es" className="flex items-center gap-3 hover:text-gold transition-colors"><Mail size={16} className="text-gold"/>hola@altepeluqueros.es</a></li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-4">
          <div className="label-overline">Horarios</div>
          <ul className="space-y-2 text-sm text-bone">
            <li className="flex justify-between border-b border-ink-700 pb-2"><span className="text-ash">Lun – Mié</span><span>10:00 – 20:00</span></li>
            <li className="flex justify-between border-b border-ink-700 pb-2"><span className="text-ash">Jue (Corpus)</span><span>10:00 – 20:00</span></li>
            <li className="flex justify-between border-b border-ink-700 pb-2"><span className="text-ash">Vie</span><span>10:00 – 20:00</span></li>
            <li className="flex justify-between border-b border-ink-700 pb-2"><span className="text-ash">Sáb</span><span>09:30 – 14:30</span></li>
            <li className="flex justify-between"><span className="text-ash">Dom</span><span className="text-gold/80">Cerrado</span></li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-4">
          <div className="label-overline">Navegación</div>
          <ul className="space-y-2 text-sm text-ash">
            <li><Link to="/" className="hover:text-bone">Inicio</Link></li>
            <li><Link to="/reservar" className="hover:text-bone">Reservar cita</Link></li>
            <li><Link to="/blog" className="hover:text-bone">Blog</Link></li>
            <li><a href="/#servicios" className="hover:text-bone">Servicios</a></li>
            <li><a href="/#estilistas" className="hover:text-bone">Estilistas</a></li>
            <li><Link to="/privacidad" className="hover:text-bone">Privacidad</Link></li>
            <li><Link to="/terminos" className="hover:text-bone">Términos</Link></li>
            <li><Link to="/admin/login" className="hover:text-gold">Área Privada</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink-700">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex flex-col md:flex-row justify-between gap-3 text-xs text-ash">
          <div>© {new Date().getFullYear()} ALTE Peluqueros. Todos los derechos reservados.</div>
          <div className="flex items-center gap-4">
            <Link to="/privacidad" className="hover:text-gold transition-colors">Privacidad</Link>
            <span className="opacity-30">·</span>
            <Link to="/terminos" className="hover:text-gold transition-colors">Términos</Link>
            <span className="opacity-30">·</span>
            <span className="flex items-center gap-1.5"><Clock size={12}/> Cookies (RGPD)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
