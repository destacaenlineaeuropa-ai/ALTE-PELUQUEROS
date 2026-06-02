import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { ShieldCheck, ChevronRight } from "lucide-react";

export default function Privacy() {
  return (
    <div className="grain min-h-screen bg-ink-950 text-bone">
      <Navbar />
      <section className="pt-32 pb-12 border-b border-ink-700">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <div className="text-xs text-ash flex items-center gap-2 mb-6">
            <Link to="/" className="hover:text-gold">Inicio</Link>
            <ChevronRight size={12} />
            <span className="text-bone">Privacidad</span>
          </div>
          <div className="flex items-center gap-3 label-overline mb-4"><ShieldCheck size={14}/> RGPD · LOPDGDD · AEPD</div>
          <h1 className="heading-display text-4xl md:text-6xl">Política de Privacidad</h1>
          <p className="text-ash mt-4 max-w-2xl">Última actualización: 1 de mayo de 2026</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-6 md:px-12 space-y-10 text-bone leading-relaxed">
          <Block n="1" title="Responsable del tratamiento">
            <p>El responsable del tratamiento de los datos personales recogidos a través de este sitio web es <strong>ALTE Peluqueros</strong>, con domicilio en C. Alegría de Oria, 51, 28027 Madrid (España), teléfono <a href="tel:+34913931694" className="text-gold hover:underline">91 393 16 94</a> y dirección de contacto <a href="mailto:hola@altepeluqueros.es" className="text-gold hover:underline">hola@altepeluqueros.es</a>.</p>
          </Block>

          <Block n="2" title="Datos que tratamos y finalidades">
            <ul className="list-disc pl-6 space-y-2 text-ash">
              <li><strong className="text-bone">Reservas online:</strong> nombre, correo electrónico, teléfono y notas opcionales, para gestionar la cita, confirmarla y prestarte el servicio contratado.</li>
              <li><strong className="text-bone">Comunicación:</strong> los datos que voluntariamente nos facilites en formularios de contacto o por correo electrónico, para responder a tu consulta.</li>
              <li><strong className="text-bone">Navegación:</strong> datos técnicos anónimos (página visitada, navegador, IP truncada) para analizar el tráfico y mejorar el sitio. Solo si das consentimiento.</li>
            </ul>
          </Block>

          <Block n="3" title="Base legal del tratamiento">
            <p>La base legal es la <strong>ejecución del contrato de prestación de servicios</strong> (reservas), tu <strong>consentimiento expreso</strong> (cookies analíticas, comunicaciones comerciales si las solicitas) y el <strong>cumplimiento de obligaciones legales</strong> (facturación, normativa fiscal).</p>
          </Block>

          <Block n="4" title="Plazo de conservación">
            <p>Conservamos los datos asociados a reservas durante el tiempo necesario para la prestación del servicio y, posteriormente, durante los plazos legales aplicables (mínimo 5 años en facturación). Los datos de navegación se conservan máximo 24 meses.</p>
          </Block>

          <Block n="5" title="Destinatarios y transferencias internacionales">
            <p>No cedemos tus datos a terceros salvo obligación legal. Empleamos proveedores tecnológicos (alojamiento web, infraestructura cloud) que actúan como encargados del tratamiento conforme al RGPD. No se realizan transferencias internacionales fuera del Espacio Económico Europeo.</p>
          </Block>

          <Block n="6" title="Tus derechos">
            <p>Puedes ejercer en cualquier momento los derechos de <strong>acceso, rectificación, supresión, oposición, limitación, portabilidad</strong> y a no ser objeto de decisiones automatizadas, escribiendo a <a href="mailto:hola@altepeluqueros.es" className="text-gold hover:underline">hola@altepeluqueros.es</a> o por correo postal al domicilio indicado en el apartado 1. Si consideras que el tratamiento no se ajusta a la normativa vigente, puedes presentar una reclamación ante la <strong>Agencia Española de Protección de Datos (www.aepd.es)</strong>.</p>
          </Block>

          <Block n="7" title="Seguridad">
            <p>Aplicamos medidas técnicas y organizativas apropiadas (cifrado en tránsito mediante HTTPS, control de accesos, copias de seguridad periódicas) para garantizar la confidencialidad, integridad y disponibilidad de tus datos.</p>
          </Block>

          <Block n="8" title="Cookies">
            <p>Empleamos cookies técnicas estrictamente necesarias y, previo consentimiento, cookies analíticas. Puedes consultar y modificar tus preferencias desde el banner inferior o desde la <Link to="/terminos" className="text-gold hover:underline">configuración de cookies</Link>.</p>
          </Block>

          <Block n="9" title="Cambios en esta política">
            <p>Podemos actualizar esta política para reflejar cambios legales o de servicio. Te informaremos en el sitio web cuando se produzcan modificaciones sustanciales.</p>
          </Block>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Block({ n, title, children }) {
  return (
    <div className="border-t border-ink-700 pt-8">
      <div className="flex items-baseline gap-4 mb-3">
        <span className="font-display text-2xl text-gold">{n}</span>
        <h2 className="heading-display text-2xl md:text-3xl">{title}</h2>
      </div>
      <div className="text-ash space-y-3">{children}</div>
    </div>
  );
}
