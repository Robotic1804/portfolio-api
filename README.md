# Portfolio API

API en Express 5 + TypeScript que envía el formulario de contacto del portfolio con [Resend](https://resend.com).
Node 24 ejecuta los `.ts` directamente (type stripping): no hay paso de compilación.

## Desarrollo

```bash
cp .env.example .env   # y completá RESEND_API_KEY
npm install
npm run dev            # http://localhost:3000, se reinicia al guardar
npm run typecheck      # revisa los tipos con TypeScript
```

## Endpoint

`POST /api/contact`

```json
{ "email": "a@b.com", "subject": "Hello", "message": "At least 10 chars", "sendCopy": true }
```

| Respuesta | Cuándo |
|---|---|
| `202 { ok: true }` | Enviado (o bot detectado por el honeypot `website`) |
| `400` | Datos inválidos o JSON roto (`fields` dice qué campo falló) |
| `429` | Más de 5 mensajes por hora desde la misma IP |
| `502` | Resend no pudo enviar el correo |

## Publicar en Render

1. New → Web Service → repo `portfolio-api` (sin Root Directory: la API está en la raíz).
2. Build command: `npm install` · Start command: `npm start` · Health check path: `/health`.
3. Environment: `NODE_VERSION=24` y las variables de `.env.example` con los valores reales
   (`PORT` no hace falta: Render lo asigna). En `ALLOWED_ORIGINS` van las dos versiones del
   dominio, con y sin `www`.
4. Copiá la URL que te da Render en `PortfolioAng/src/environments/environment.ts` (sin `/` al final).

El plan gratuito duerme el servidor tras 15 minutos sin visitas: el primer pedido tarda ~30–50 s.
