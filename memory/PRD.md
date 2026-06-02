# ALTE PELUQUEROS — Product Requirements Document

## Problem Statement (original)
Plataforma web full-stack para el salón de belleza **ALTE Peluqueros** ubicado en C. Alegría de Oria, 51, San Blas-Canillejas, 28027 Madrid (tel. 91 393 16 94). Incluye:
- Sitio cliente (landing + sistema de reservas online con calendario interactivo)
- Dashboard administrativo con CMS, inventario, analítica y módulo de importación/exportación CSV/Excel para 4 áreas (productos, clientes, reservas, tráfico)
- Estética luxury dark (carbón / dorado metalizado) con tipografías premium
- Banner RGPD/AEPD conforme a normativa española
- SEO local con Schema Markup LocalBusiness / HairSalon

## Tech Stack
- **Backend**: FastAPI + Motor (Mongo async) + bcrypt + PyJWT + pandas/openpyxl
- **Frontend**: React 18 + React Router 6 + TailwindCSS + Recharts + Sonner toasts + lucide-react
- **DB**: MongoDB (collections: users, services, stylists, products, bookings, clients, visits)
- **Auth**: JWT (cookie httpOnly + Bearer en localStorage como fallback)

## User Personas
1. **Cliente final** — Reserva citas online en pocos pasos, navega servicios y conoce al equipo.
2. **Admin / Recepción** — Gestiona contenidos (CMS), inventario, reservas, clientes y analítica.

## Core Requirements (static)
- Hero impactante, manifiesto, grid de servicios con imagen + precio + duración
- Galería de estilistas con especialidades
- Mapa de Google embebido en gris/oscuro
- Footer con teléfono, dirección, horarios y links
- Banner RGPD: Aceptar todas / Rechazar / Configurar (3 categorías)
- Reservas en 4 pasos: Servicio → Estilista → Calendario + Slot → Datos cliente → Confirmación
- Slots reales calculados según horarios de negocio (Dom cerrado, Sáb 9:30-14:30, resto 10-20)
- Prevención de doble-reserva por estilista
- Admin login con email/contraseña (JWT)
- Dashboard con KPIs: visitas, reservas, clientes, conversión, facturación, stock bajo
- Gráficos: serie temporal (14 días) y top servicios
- CRUD: servicios (CMS), estilistas, inventario de productos
- Gestión de reservas con cambio de estado y filtros
- Listado de clientes con búsqueda
- Importación/Exportación CSV/XLSX para 4 áreas (productos, clientes, reservas, visitas)
- SEO: SSR no aplicable (CRA), pero `index.html` incluye meta + JSON-LD `HairSalon` con dirección, horarios y geo

## Implemented (2026-05-30) — MVP COMPLETE & VERIFIED
- ✅ Backend completo (todos los endpoints) — **31/31 tests pasados**
- ✅ Seeding idempotente: admin, 8 servicios, 4 estilistas, 5 productos
- ✅ Landing pública con hero, manifiesto, servicios, estilistas, bento de valores y mapa
- ✅ Sistema de reservas de 4 pasos con calendario propio (no shadcn dep)
- ✅ Cookie banner RGPD/AEPD con configuración granular
- ✅ Admin login JWT + ProtectedRoute (Bearer en localStorage + cookies httpOnly)
- ✅ Dashboard con 6 KPIs + 2 gráficos Recharts + sección salud del salón
- ✅ CRUD Servicios / Estilistas / Productos con modal in-page
- ✅ Gestión de Reservas con filtro de estado y búsqueda
- ✅ Listado Clientes con búsqueda
- ✅ Importar/Exportar CSV+XLSX para 4 áreas (productos, clientes, reservas, visitas)
- ✅ Tracking de visitas con consentimiento (no se registra si "rechazado")
- ✅ Schema Markup HairSalon en index.html (SEO local Madrid/San Blas-Canillejas)
- ✅ Estética luxury dark con Playfair Display + Manrope + acento metálico #C5A880
- ✅ Polish: AuthContext skip /me en rutas públicas si no hay token

## Refinamientos (2026-05-30 — Iteración 2)
- ✅ **Hero overlap corregido**: La franja de stats ahora es una sección independiente, ya no tapa Manifiesto.
- ✅ **Reservas 100% funcional**: Calendario abre automáticamente en el primer mes con días reservables (auto-jump si el actual no tiene). Flujo completo verificado end-to-end (servicio → estilista → fecha → slot → datos → confirmación).
- ✅ **Botón WhatsApp flotante**: Pildora dorada/oscura con icono oficial, número de teléfono, animación de ping suave, aparece tras 1.2s. Sólo en rutas públicas. Link `wa.me/34913931694` con mensaje pre-rellenado.
- ✅ **Border-radius luxury**: 10px (botones), 8px (inputs/slots/calendario), 14-16px (cards/modales/bento), 24px (toggle círculo confirmación). Suaviza la rigidez sin perder elegancia.

## Backlog (P1)
- Notificaciones por email (Resend/SendGrid) a cliente y al salón al confirmar reserva
- Galería completa de trabajos (antes/después) con lightbox
- Política de cancelación con auto-cancel pasada cierta hora
- Multi-admin con roles (recepción / dueño)
- Estadísticas exportables como PDF mensual
- Integración con Google Analytics (opcional, segundo provider)

## Backlog (P2)
- App PWA instalable con notificaciones push
- Programa de fidelización por puntos
- Pago de anticipo con Stripe al reservar
- WhatsApp Business para recordatorios automáticos
- Multilenguaje (EN/ES)

## Architecture Notes
- `/api/*` prefixed (Kubernetes ingress)
- CORS abierto (`allow_origins=*`, sin credentials) — frontend usa Bearer token desde localStorage como mecanismo principal, cookies httpOnly como secundario
- Sliding 30-min slot generator con verificación de solape por duración del servicio
- Pandas para CSV/Excel masivos
- `BUSINESS_HOURS` hardcodeado en backend (puede moverse a admin settings en futuro)
