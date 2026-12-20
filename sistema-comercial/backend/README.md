# API del Sistema Comercial Vicmar Services

Backend Node.js + Express + PostgreSQL. Se mantiene aislado del sitio público.

## Requisitos
- Node.js 20 o superior
- PostgreSQL 14 o superior

## Instalación local
1. Copiar `.env.example` a `.env` y completar las variables.
2. Crear una base de datos PostgreSQL.
3. Ejecutar `psql "$DATABASE_URL" -f schema.sql`.
4. Ejecutar `npm install`.
5. Crear el primer administrador: `npm run admin:create -- admin@vicmarserv.com "Contraseña-larga-de-12+" "Administrador Vicmar"`.
6. Iniciar con `npm start`.

## Variables
- `DATABASE_URL`: conexión PostgreSQL.
- `SESSION_SECRET`: secreto aleatorio de al menos 32 caracteres.
- `APP_ORIGIN`: origen del frontend permitido; varios orígenes separados por coma.
- `COOKIE_SECURE=true` en HTTPS/producción.
- `NODE_ENV=production` en producción.

No subir nunca el archivo `.env` ni compartir contraseñas o cadenas de conexión.

## API inicial
- `GET /api/health`
- `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`
- Recursos protegidos: `clients`, `leads`, `services`, `quotes`, `work_orders`, `payments`, `contracts` (GET, POST, PATCH).

Las sesiones se almacenan en PostgreSQL y la cookie es HttpOnly. El acceso exige usuario activo. El administrador inicial se crea mediante el script; no hay credenciales por defecto.

## Estado
Esta API es la base de la segunda etapa. El frontend existente aún utiliza almacenamiento local y debe conectarse a estos endpoints en una siguiente integración. Antes de producción se debe probar la API, revisar permisos por rol, validaciones específicas por recurso, auditoría y copias de seguridad.
