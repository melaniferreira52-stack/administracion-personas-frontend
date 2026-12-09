# Administración de Personas – Frontend (React + Vite)

## Desarrollo local
```bash
npm install
cp .env.example .env      # ajusta las URLs si hace falta
npm run dev               # http://localhost:5173
```
Levanta antes los 3 servicios del backend (3000 gestión, 3001 autenticación, 3002 reportes).

## Producción en Render (Static Site)
- Build command: `npm install && npm run build`
- Publish directory: `dist`
- Redirects/Rewrites: `/*` → `/index.html` (Rewrite)  ← necesario para que /login, /personas… funcionen al recargar
- Environment: `VITE_AUTH_URL`, `VITE_GESTION_URL`, `VITE_REPORTES_URL` (URLs públicas de tus 3 servicios)

## Variables a ajustar en el backend
- `CORS_ORIGIN` (los 3 servicios) = URL del frontend, sin "/" final
- `APP_REDIRECT_URL` (srv-autenticacion) = `https://TU-FRONTEND/oauth/resultado`
