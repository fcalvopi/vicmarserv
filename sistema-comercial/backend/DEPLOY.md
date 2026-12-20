# Despliegue en Render

## Blueprint
1. En Render, selecciona **New + → Blueprint** y conecta el repositorio `fcalvopi/vicmarserv`.
2. Selecciona la rama `sistema-comercial-v1`.
3. Render detectará `sistema-comercial/backend/render.yaml` y propondrá crear PostgreSQL y el servicio web.
4. Revisa los planes y la región antes de confirmar. El plan de base de datos definido en el blueprint puede tener costo; cámbialo si Render no lo ofrece o si deseas otro plan.
5. En el servicio web, define `APP_ORIGIN` con el origen HTTPS exacto del frontend. No uses comodines.
6. Despliega. Comprueba `https://TU-SERVICIO.onrender.com/api/health`.

## Inicialización de tablas y administrador
El esquema SQL debe ejecutarse una sola vez en la base creada:
- Abre la consola SQL de la base de datos Render.
- Ejecuta el contenido de `schema.sql`.
- En el Shell del servicio web, ejecuta `npm run admin:create -- correo@vicmarserv.com "UNA-CONTRASEÑA-LARGA" "Administrador Vicmar"`.

No publiques la contraseña ni pegues aquí el valor de `DATABASE_URL` o `SESSION_SECRET`.

## Estado de integración
El servidor API y sus recursos están preparados, pero el panel HTML aún no está conectado a los endpoints. No habilites el uso operativo ni cargues datos reales hasta terminar la integración del frontend, validar permisos y probar recuperación de respaldos.
