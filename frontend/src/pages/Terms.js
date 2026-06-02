import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { FileText, ChevronRight } from "lucide-react";

export default function Terms() {
  return (
    <div className="grain min-h-screen bg-ink-950 text-bone">
      <Navbar />
      <section className="pt-32 pb-12 border-b border-ink-700">
        <div className="max-w-4xl mx-auto px-6 md:px-12">
          <div className="text-xs text-ash flex items-center gap-2 mb-6">
            <Link to="/" className="hover:text-gold">Inicio</Link>
            <ChevronRight size={12} />
            <span className="text-bone">Términos y Condiciones</span>
          </div>
          <div className="flex items-center gap-3 label-overline mb-4"><FileText size={14}/> Aviso Legal</div>
          <h1 className="heading-display text-4xl md:text-6xl">Términos y Condiciones</h1>
          <p className="text-ash mt-4 max-w-2xl">Última actualización: 1 de mayo de 2026</p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-4xl mx-auto px-6 md:px-12 space-y-10 text-bone leading-relaxed">
          <Block n="1" title="Información general">
            <p>El presente sitio web es titularidad de <strong>ALTE Peluqueros</strong> ubicado en C. Alegría de Oria, 51, 28027 Madrid (España), teléfono <a href="tel:+34913931694" className="text-gold hover:underline">91 393 16 94</a>, correo de contacto <a href="mailto:hola@altepeluqueros.es" className="text-gold hover:underline">hola@altepeluqueros.es</a>. El acceso y uso del sitio implica la aceptación expresa y plena de estos términos.</p>
          </Block>

          <Block n="2" title="Servicios ofrecidos">
            <p>A través del sitio puedes consultar nuestros servicios de peluquería, coloración, tratamientos y peinados, así como reservar citas en línea. Los precios indicados son orientativos y pueden variar en función del estado del cabello, su longitud y los productos utilizados, lo que se confirmará en la consulta inicial.</p>
          </Block>

          <Block n="3" title="Reservas online">
            <ul className="list-disc pl-6 space-y-2 text-ash">
              <li>La reserva online queda registrada con el estado <strong className="text-bone">"confirmada"</strong> de forma automática.</li>
              <li>Las modificaciones o cancelaciones gratuitas pueden realizarse hasta <strong className="text-bone">24 horas</strong> antes de la cita, llamando al 91 393 16 94 o por WhatsApp.</li>
              <li>Las cancelaciones con menos de 24h o las ausencias sin aviso (<em>"no show"</em>) podrán suponer la solicitud de un anticipo en futuras reservas.</li>
              <li>Llegar con más de 15 minutos de retraso puede implicar la reprogramación del servicio según la disponibilidad del estilista.</li>
            </ul>
          </Block>

          <Block n="4" title="Precios y pagos">
            <p>Los precios incluyen IVA. El pago se realiza al finalizar el servicio en el salón mediante efectivo, tarjeta o Bizum. En servicios largos (mechas, keratina) podemos solicitar un anticipo en el momento de la reserva si la cita es en temporada alta.</p>
          </Block>

          <Block n="5" title="Garantía del servicio">
            <p>Si el resultado del color o el corte no se ajusta a lo acordado en la consulta inicial, dispones de <strong>7 días</strong> para comunicarlo y acudir al salón para un retoque sin coste. Esta garantía no cubre cambios de opinión, modificaciones realizadas por el cliente fuera del salón ni cuidado capilar inadecuado.</p>
          </Block>

          <Block n="6" title="Propiedad intelectual">
            <p>Todos los contenidos del sitio (textos, imágenes, logotipos, código) son propiedad de ALTE Peluqueros o de sus licenciantes y están protegidos por la normativa de propiedad intelectual e industrial. Queda prohibida la reproducción total o parcial sin autorización escrita.</p>
          </Block>

          <Block n="7" title="Responsabilidad">
            <p>ALTE Peluqueros no se hace responsable de los daños derivados del uso indebido del sitio, de la imposibilidad de acceso temporal por causas técnicas, ni de los contenidos de webs de terceros enlazados desde el nuestro.</p>
          </Block>

          <Block n="8" title="Política de devoluciones (productos)">
            <p>Los productos cosméticos vendidos en salón no admiten devolución una vez abiertos, salvo defecto de fabricación. Para reclamaciones, conserva el ticket y dirígete al salón en un plazo máximo de 14 días.</p>
          </Block>

          <Block n="9" title="Resolución de conflictos y legislación aplicable">
            <p>Las presentes condiciones se rigen por la legislación española. Para cualquier controversia, las partes se someten a los Juzgados y Tribunales de Madrid capital, salvo que la normativa de consumo establezca otro fuero. También puedes acudir a la plataforma europea de resolución de litigios en línea: <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noreferrer" className="text-gold hover:underline">ec.europa.eu/consumers/odr</a></p>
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
