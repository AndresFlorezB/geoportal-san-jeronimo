import { titulo } from './pieza.js';
export default async c => {
  c.innerHTML = titulo('Métodos y fuentes', 'Cómo se hizo cada cálculo, de dónde salió cada dato y qué no se puede concluir con ellos.') +
`<section class="blo"><div class="env"><h2>Paso a paso</h2><ol class="pasos">
<li><h3>Buscar las estaciones</h3><p>Se revisaron 80 archivos de lluvia del IDEAM en un radio de 60 km. Treinta tenían datos entre 1980 y 2025.</p></li>
<li><h3>Aplicar la regla de calidad</h3><p>Datos en los últimos 15 años y máximo 10 % de días faltantes de 2011 a 2025. Pasaron 22. Llanos de San Juan, con 10,73 %, entró como excepción por ser la única del municipio.</p></li>
<li><h3>Probar que cada serie sea pareja</h3><p>Cuatro pruebas de homogeneidad y una comparación con estaciones vecinas. Caicedo y Cruces Arriba salieron del grupo por saltos muy grandes. Quedaron 21.</p></li>
<li><h3>Completar los días que faltan</h3><p>Para cada estación se probaron varias formas de estimar con sus vecinas y se usó la de menor error. Se evaluó escondiendo datos reales.</p></li>
<li><h3>Dibujar el mapa de lluvia</h3><p>Kriging con deriva externa: combina las estaciones con la altura del terreno. Se sumaron 14 puntos del plan de la cuenca del río Aurra. La cuadrícula es de 250 m.</p></li>
<li><h3>Calcular la evapotranspiración</h3><p>Fórmula de Turc con la lluvia y la temperatura de cada año, de 1980 a 2025.</p></li>
<li><h3>Trazar las cuencas</h3><p>Con el modelo de elevación Copernicus de 30 m. Para cada una se midieron área, altura, pendiente, forma, cauce y tiempo de concentración.</p></li>
<li><h3>Pasar de lluvia a caudal</h3><p>Lluvia menos evapotranspiración, corregida con lo que de verdad se midió en Peñalta: 0,67.</p></li></ol></div></section>
<section class="blo gris"><div class="env"><h2>Lo que no se debe concluir</h2><ul class="hall">
<li><b>Los caudales de las quebradas no están medidos.</b><p>Solo hay medición larga en el río Aurra. Para diseñar una captación hay que aforar, ojalá entre enero y marzo.</p></li>
<li><b>El dato de lluvia tiene un margen amplio.</b><p>En un sitio cualquiera el valor puede variar unos 370 mm al año hacia arriba o hacia abajo.</p></li>
<li><b>Los mapas no reemplazan una visita.</b><p>Las capas tienen escalas de 1:25.000 a 1:500.000. No sirven para fijar linderos ni para decidir sobre un lote.</p></li>
<li><b>Las bocatomas y las concesiones no están en su punto exacto.</b><p>Para cuidar los acueductos y la privacidad, cada una se movió al azar dentro de un cuadro de unos 500 m. La de Tafetanes no aparece porque su sitio está en verificación.</p></li>
<li><b>El efecto de El Niño es un promedio.</b><p>Cada evento es distinto. El de 2018 a 2019, por ejemplo, trajo 9 % más de lluvia.</p></li>
<li><b>Una concesión vencida puede estar en trámite.</b><p>El estado sale de la fecha del expediente. Confirme siempre con Corantioquia.</p></li></ul></div></section>
<section class="blo"><div class="env"><h2>Fuentes</h2><div class="tw"><table><thead><tr><th>Tema</th><th>Fuente</th><th>Qué se usó</th></tr></thead><tbody>
<tr><th scope="row">Lluvia</th><td>IDEAM</td><td>Series diarias de 1980 a 2025</td></tr>
<tr><th scope="row">Caudal del río Aurra</th><td><a href="https://zenodo.org/records/18794895" target="_blank" rel="noopener">CAMELS-COL</a>, con datos del IDEAM</td><td>Estación Peñalta, 1981 a 2017. Se quitó mayo a octubre de 1999 por valores anómalos</td></tr>
<tr><th scope="row">Puntos de apoyo de lluvia</th><td>POMCA del río Aurra, 2017</td><td>14 estaciones, tabla 13, páginas 79 y 80</td></tr>
<tr><th scope="row">Época seca</th><td>PORH, Corantioquia</td><td>Tabla 2, página 26</td></tr>
<tr><th scope="row">El Niño y La Niña</th><td><a href="https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/oni/v6/" target="_blank" rel="noopener">NOAA, ONI versión 6</a> y <a href="https://datahub.io/core/el-nino-oni" target="_blank" rel="noopener">DataHub</a></td><td>Índice mensual desde 1950 hasta el trimestre de septiembre a noviembre de 2026</td></tr>
<tr><th scope="row">Relieve</th><td>Copernicus GLO-30</td><td>Alturas cada 30 m</td></tr>
<tr><th scope="row">Imagen de satélite</th><td>Sentinel-2, 15 de febrero de 2024</td><td>Fondo del mapa, 10 m por punto</td></tr>
<tr><th scope="row">DRMI</th><td>RUNAP: <a href="https://runap.parquesnacionales.gov.co/area-protegida/1804" target="_blank" rel="noopener">Bosque Seco</a>, <a href="https://runap.parquesnacionales.gov.co/area-protegida/347" target="_blank" rel="noopener">Páramos</a> y <a href="https://runap.parquesnacionales.gov.co/area-protegida/400" target="_blank" rel="noopener">Divisoria</a></td><td>Límites oficiales</td></tr>
<tr><th scope="row">Coberturas</th><td>Mapas Corine Land Cover, <a href="https://esa-worldcover.org/en" target="_blank" rel="noopener">ESA WorldCover</a> y <a href="https://glad.earthengine.app/view/global-forest-change" target="_blank" rel="noopener">Global Forest Change</a></td><td>2007, 2019, 2021 y pérdida anual de 2001 a 2025</td></tr>
<tr><th scope="row">Concesiones</th><td>Corantioquia</td><td>611 expedientes de San Jerónimo, sin nombres ni ubicación exacta</td></tr>
<tr><th scope="row">Acueductos priorizados</th><td>Listado municipal y expedientes de Corantioquia</td><td>Un acueducto en cada una de las ocho veredas del proyecto</td></tr>
<tr><th scope="row">Cronograma</th><td>Propuesta del proyecto, diciembre de 2026</td><td>Fechas tentativas</td></tr>
<tr><th scope="row">Suelo, amenaza, usos, prioridades y vías</th><td>Geodatabase de Corantioquia</td><td>Escalas de 1:25.000 a 1:500.000</td></tr>
<tr><th scope="row">Nombres de cerros, altos, sectores y sitios</th><td>Geodatabase de Corantioquia</td><td>86 nombres dentro y cerca del municipio. Se dejaron por fuera los nombres de personas y de fincas o haciendas identificadas como tales</td></tr>
<tr><th scope="row">Bosque seco tropical</th><td>Ministerio de Ambiente</td><td>Capa nacional de 2019</td></tr>
<tr><th scope="row">Municipio</th><td>Plan de Desarrollo Municipal 2024-2027</td><td>Historia, población, límites y economía</td></tr></tbody></table></div>
<p class="nota" style="margin-top:18px">Coordenadas en MAGNA-SIRGAS Origen Nacional (EPSG:9377). Mapa dibujado con MapLibre. Consulta de las fuentes en línea: diciembre de 2026.</p></div></section>`;
};
