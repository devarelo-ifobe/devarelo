# Logos y capturas reales

Colocar aquí los recursos de cada solución:

- `zima360/`
- `nubeframa/` (nombre visible: Nube Pharma)
- `certisoft/`
- `inventori/` (nombre visible: Inventory)

Para incorporar un logo, establecer por ejemplo `"logo": "assets/images/proyectos/zima360/logo.png"` en `data/proyectos.json`. Se admiten PNG, JPG, WEBP o SVG. Preferir un archivo con fondo transparente y espacio de seguridad adecuado.

Para capturas, añadir sus rutas al arreglo `imagenes` de la solución. Usar imágenes reales autorizadas, legibles y sin información personal, credenciales ni datos de clientes visibles.

Ejecutar `npm run build:pages` y `npm run check`. Si no hay logo, la ficha muestra únicamente el nombre de la solución. No se genera un logo sustituto.
