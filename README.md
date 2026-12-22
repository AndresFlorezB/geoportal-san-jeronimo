# El agua de San Jerónimo

Geoportal hidroclimático del municipio de San Jerónimo, Antioquia. Proyecto San Jerónimo: Agua, Vida y Territorio, diciembre de 2026.

Sitio: https://andresflorezb.github.io/geoportal-san-jeronimo/

Muestra en un mapa 3D dónde llueve, cuánta agua lleva cada quebrada, qué permisos hay para tomarla y qué áreas la protegen. Incluye los ocho acueductos veredales del proyecto, un cronograma tentativo de jornadas y un análisis satelital de la vegetación, la humedad, las marcas de quema y la aridez entre 1984 y 2026.

## Contenido

| Carpeta | Qué guarda |
|---|---|
| `app` | Páginas, estilos y gráficas |
| `datos` | Series y resultados en JSON |
| `capas` | Capas del mapa en GeoJSON e imágenes |
| `relieve`, `sat` | Elevación (Copernicus GLO-30) e imagen Sentinel-2, en teselas |
| `satelite` | Análisis satelital: valores en `img` (WebP), marcas de quema por año en `quemas` y cifras en `datos.json`. Solo se descarga cuando se usa |
| `lib`, `fonts` | MapLibre GL JS y la tipografía Archivo, con sus licencias |

## Ubicaciones aproximadas

Las bocatomas, las obras de los acueductos y las concesiones no están en su punto exacto. Cada una se movió al azar dentro de un cuadro de unos 500 m, y el borde bajo de cada cuenca abastecedora está generalizado. Las concesiones no llevan nombres ni números de expediente.

## Cambiar una fecha del cronograma

Todas las fechas salen de `datos/cronograma.json`. Al cambiar una allí se actualizan la lista, el mapa, el calendario y los textos. El cronograma es una propuesta y puede cambiar.

## Publicación

Es un sitio estático, sin compilación. El flujo `.github/workflows/pages.yml` publica la rama `main` en GitHub Pages. Para verlo en un computador, abra la carpeta con cualquier servidor web local, por ejemplo `python3 -m http.server`.

## Alcance

La lluvia tiene un margen de error de unos 370 mm al año en cualquier punto. Los caudales de las quebradas son calculados; solo el del río Aurra está medido. El agua en el suelo es un estimado con error de 12,5 puntos y sin medición de campo. Las marcas de quema son un indicio por verificar en el terreno. El geoportal sirve para comparar y priorizar. No reemplaza aforos, visitas de campo, permisos ni diseños.

## Derechos

Los datos de terceros conservan sus fuentes, condiciones y derechos: IDEAM, Corantioquia, Municipio de San Jerónimo, RUNAP, Ministerio de Ambiente, NOAA, CAMELS-COL, Copernicus, ESA WorldCover, Global Forest Change, Landsat (USGS), NASA FIRMS y NASA POWER. El detalle está en la página Métodos y fuentes. Contiene datos modificados de Copernicus Sentinel de 2017 a 2026.
