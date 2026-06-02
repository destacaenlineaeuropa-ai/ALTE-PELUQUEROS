# ALTE Peluqueros — Credenciales de prueba

## Administrador (acceso al dashboard)
- **URL**: `/admin/login`
- **Email**: `admin@altepeluqueros.es`
- **Contraseña**: `Alte2026!`
- **Rol**: `admin`

> El admin se siembra de forma idempotente desde las variables de entorno `ADMIN_EMAIL` y `ADMIN_PASSWORD` definidas en `/app/backend/.env`. Si se modifica la contraseña en el `.env` se actualiza el hash automáticamente al arrancar el backend.

## Endpoints de autenticación
- `POST /api/auth/login` — body: `{ "email": "...", "password": "..." }`
- `POST /api/auth/logout`
- `GET  /api/auth/me`

La respuesta de `/api/auth/login` define cookies `httpOnly` (`access_token`, `refresh_token`) y además devuelve `access_token` para usarse como `Authorization: Bearer ...` (el frontend lo almacena en `localStorage` como fallback).

## Endpoints públicos relevantes
- `GET /api/services` — lista de servicios activos
- `GET /api/stylists` — lista de estilistas activos
- `GET /api/availability?stylist_id=...&service_id=...&date=YYYY-MM-DD`
- `POST /api/bookings` — crea una reserva
- `POST /api/visits` — registra visita anónima

## Endpoints admin (protegidos)
- CRUD: `/api/admin/services`, `/api/admin/stylists`, `/api/admin/products`
- `/api/admin/bookings`, `/api/admin/clients`, `/api/admin/visits`
- Analytics: `/api/admin/analytics/{summary,timeseries,top-services}`
- Export CSV: `/api/admin/export/{products,clients,bookings,visits}`
- Import CSV/XLSX: `/api/admin/import/{products,clients,bookings,visits}` (multipart `file`)
