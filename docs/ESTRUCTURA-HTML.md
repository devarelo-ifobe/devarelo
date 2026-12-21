# Una página por archivo HTML

Cada página contiene su propio documento completo: cabecera HTML, metadatos, contenido principal y referencias a recursos compartidos. Ninguna subpágina carga su contenido desde `index.html`.

`index.html` se reserva exclusivamente para Inicio. La portada incluye resúmenes y enlaces a las otras páginas, no sus documentos completos.

```text
index.html
html/
  servicios/
    servicios.html
    desarrollo-web/
      desarrollo-web.html
    desarrollo-aplicaciones/
      desarrollo-aplicaciones.html
    automatizacion/
      automatizacion.html
  soluciones/
    soluciones.html
  nosotros/
    nosotros.html
  contacto/
    contacto.html
  trabaja-con-nosotros/
    trabaja-con-nosotros.html
    ofertas/ (un HTML propio por oferta publicada)
  filiales/
    filiales.html
    zima360/
      zima360.html
    nubeframa/
      nube-pharma.html
    certisoft/
      certisoft.html
    inventori/
      inventory.html
```

Los directorios `nubeframa` e `inventori` conservan sus identificadores anteriores; los archivos y nombres visibles corresponden a Nubefarma e Inventory.

## Recursos compartidos

- `js/componentes.js`: menú y pie, como se solicitó desde el inicio. No inserta contenido en el área principal de ninguna página.
- `css/`: colores y estilos por capas.
- `js/main.js`: buscador y consulta, sin cargar el contenido principal de los HTML.
- `assets/`: Bootstrap, iconos, tipografía e imágenes.

Las páginas se pueden abrir por su ruta directa, con el servidor o como archivos locales. Un error en el HTML de Inicio no cambia el contenido almacenado en el HTML de Servicios o de otra sección. Un cambio en un recurso compartido sí puede afectar al componente que lo utiliza.

## Edición y generación

Los 14 HTML existen físicamente y funcionan sin ejecutar el generador. Se puede inspeccionar y editar cada archivo por separado. Si después se vuelve a ejecutar `npm run build:pages`, los archivos se reconstruyen desde las plantillas y los datos; trasladar previamente a esas fuentes los cambios que se deseen conservar.

`data/paginas.json` contiene el inventario de páginas. El servidor local redirige las direcciones anteriores a las nuevas para conservar los enlaces usados durante la revisión. Además, los `index.html` antiguos se conservan como archivos mínimos de compatibilidad para vistas previas estáticas: solo redirigen, no contienen ni centralizan el contenido. Los documentos reales siguen siendo los 14 HTML con nombre propio enumerados arriba.

Ejecutar `npm run check` para revisar los documentos y sus referencias.
