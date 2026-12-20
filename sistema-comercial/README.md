# Sistema Comercial VICMAR SERVICES — versión inicial

Aplicación web inicial de gestión comercial para Vicmar Services.

## Incluye
- Panel de indicadores comerciales.
- Registro, edición y búsqueda de clientes.
- Registro y seguimiento de prospectos.
- Cotizaciones con cálculo de costo, utilidad e IVA.
- Impresión de cotizaciones desde el navegador.
- Órdenes de trabajo generadas al aprobar una cotización.
- Registro de pagos y saldos.
- Contratos de mantenimiento recurrente.
- Catálogo editable de servicios.
- Exportación de clientes CSV y respaldo/restauración JSON.

## Abrir
Abrir `index.html` en un navegador moderno. Para publicarlo bajo GitHub Pages, habilitar Pages desde la rama `sistema-comercial-v1`, carpeta `/sistema-comercial`, o integrar esa carpeta al despliegue existente.

## Importante: alcance de esta versión
Esta entrega es un prototipo funcional de navegador. Guarda datos en localStorage del dispositivo y navegador actual. No tiene autenticación, base de datos central, sincronización entre dispositivos, control de acceso ni copias automáticas. No introducir datos sensibles ni utilizar como sistema contable/facturación oficial.

## Siguiente fase recomendada
Implementar API backend y base de datos persistente, autenticación segura para administrador, auditoría de cambios, generación PDF real, plantillas comerciales y despliegue protegido en subdominio privado.
