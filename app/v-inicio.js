import { $, $$, datos, nf, MESL } from './nucleo.js';
import { titulo, cifras, hueco, ponMapa, CLASE } from './pieza.js';
import { abrirVista } from './v-mapa.js';
export default async c => {
  const [cu, ca, co, va, cb, ve] = await Promise.all(['cuencas', 'caudal', 'concesiones', 'variabilidad', 'coberturas', 'veredas'].map(datos)), mu = cu.c.find(x => x.id === 'municipio');
  const seco = ve.reduce((a, b) => a.ex < b.ex ? a : b), hum = ve.reduce((a, b) => a.ex > b.ex ? a : b), per = Object.values(cb.perdida).reduce((a, b) => a + b, 0);
  const TEMAS = [
    { v: 'territorio', n: 'Relieve y veredas', d: 'De 521 m en el río Aurra a 3.062 m en la parte alta', e: { capas: ['vias', 'urbano'] }, p: '#municipio' },
    { v: 'lluvia', n: 'Lluvia', d: `${nf(mu.P)} mm al año en promedio`, e: { capas: ['estaciones_lluvia'], clima: 'lluvia' }, p: '#clima' },
    { v: 'etr', n: 'Evapotranspiración', d: `${nf(mu.E)} mm al año vuelven al aire`, e: { clima: 'etr' }, p: '#clima' },
    { v: 'cuencas', n: 'Cuencas y caudal', d: 'Once cuencas con su lluvia y su caudal', e: { capas: ['cuencas', 'estaciones_caudal'], base: 'claro' }, p: '#cuencas' },
    { v: 'drmi', n: 'DRMI y áreas de interés', d: 'Casi una cuarta parte del municipio', e: { capas: ['drmi', 'nucleo_bst', 'paramo'], base: 'claro' }, p: '#areas' },
    { v: 'priorizados', n: 'Acueductos priorizados', d: 'Ocho veredas, su acueducto y su cuenca', e: { capas: ['priorizadas', 'abastecedoras', 'captaciones'], base: 'claro' }, p: '#priorizados' },
    { v: 'jornadas', n: 'Cronograma tentativo', d: 'Fecha propuesta para cada vereda', e: { capas: ['jornadas'], base: 'claro' }, p: '#cronograma' },
    { v: 'concesiones', n: 'Concesiones de agua', d: `${nf(co.n.Vigente)} permisos vigentes por ${nf(co.q.Vigente, 1)} L/s`, e: { capas: ['concesiones'], base: 'claro' }, p: '#concesiones' },
    { v: 'coberturas', n: 'Coberturas del suelo', d: 'Bosque, rastrojo, pasto, cultivo y construcción', e: { capas: ['cobertura_2019'], base: 'claro' }, p: '#coberturas' }
  ];
  c.innerHTML = `<section class="hero"><img src="fotos/portada.webp" alt="Vista en relieve del municipio de San Jerónimo, con sus veredas y quebradas" width="1920" height="960"><div class="hero-t env"><h1>El agua de San Jerónimo</h1><p>En un año medio caen ${nf(mu.P)} mm de lluvia sobre el municipio. Unos ${nf(mu.E)} vuelven al aire y el resto alimenta las quebradas. Aquí puede ver dónde llueve, cuánta agua lleva cada cuenca, quién tiene permiso para usarla y qué áreas la protegen.</p><div class="bts"><a class="bt nar" href="#mapa">Abrir el mapa 3D</a><a class="bt cla" href="#priorizados">Ver los 8 acueductos</a></div></div></section>
<div class="env">${cifras([[nf(mu.P), 'mm/año', 'Lluvia media del municipio, 1980 a 2025. Calculada con 21 estaciones.'], [nf(mu.E), 'mm/año', 'Evapotranspiración: agua que regresa al aire desde el suelo y las plantas.'], [nf(ca.res.Q, 2), 'm³/s', 'Caudal medio del río Aurra, medido en la estación Peñalta de 1981 a 2017.'], [nf(co.q.Vigente, 1), 'L/s', `Agua entregada por Corantioquia en ${co.n.Vigente} concesiones vigentes.`]])}</div>
<section class="aviso"><div class="env"><h2>Hoy hay un El Niño muy fuerte</h2><div><p>El índice que mide El Niño llegó a +2,7 °C entre septiembre y noviembre de 2026, el valor más alto desde 1950. <a href="https://www.minambiente.gov.co/fenomeno-el-nino-gobierno-ratifica-la-necesidad-de-ahorro-y-preparacion-durante-la-temporada-seca/" target="_blank" rel="noopener">El Ministerio de Ambiente</a> avisó el 10 de diciembre que lo más probable es que siga hasta marzo de 2027, con menos lluvia en la región Andina.</p><p>En San Jerónimo, durante los meses de El Niño desde 1980, llovió ${nf(-va.ensoP['El Niño'])} % menos y el río Aurra bajó ${nf(-va.ensoQ['El Niño'])} %. Además, febrero es el mes en que el río trae menos agua. <a href="#clima">Ver el efecto de El Niño</a></p></div></div></section>
<section class="blo"><div class="env"><h2>Recorra el municipio</h2><p>Elija un tema para verlo en el mapa. Pase el cursor o toque un sitio para leer su dato. Con el botón derecho, o con dos dedos, puede girar e inclinar el relieve.</p></div>
<div class="mi" style="margin-top:28px"><ul class="lista">${TEMAS.map((t, i) => `<li><button data-i="${i}" aria-pressed="${!i}"><b>${t.n}</b><small>${t.d}</small></button></li>`).join('')}</ul>${hueco('')}</div><div class="env"><p style="margin-top:16px"><a class="lk" id="mas" href="${TEMAS[0].p}">Leer más sobre este tema</a></p></div></section>
<section class="blo"><div class="env"><h2>Lo que muestran los datos</h2><ul class="hall">
<li><b>La parte alta produce casi cuatro veces más agua que la baja.</b><p>En ${hum.n} escurren cerca de ${nf(hum.ex)} mm al año. En ${seco.n}, tierra de bosque seco, apenas ${nf(seco.ex)}.</p></li>
<li><b>El río Aurra baja a un tercio en sus días secos.</b><p>Su promedio es ${nf(ca.res.Q, 2)} m³/s. En los días más secos, uno de cada veinte, lleva menos de ${nf(ca.res.q95, 2)}.</p></li>
<li><b>Nueve concesiones vencen en 2027.</b><p>Suman ${nf(co.vence[0][2], 1)} L/s, la cuarta parte de lo otorgado. <a href="#concesiones">Ver el calendario</a></p></li>
<li><b>El 23,5 % del municipio está dentro de un DRMI.</b><p>Son tres áreas protegidas: Bosque Seco, Páramos y Divisoria. <a href="#areas">Ver cada una</a></p></li>
<li><b>Se perdieron ${nf(per)} hectáreas con árboles entre 2001 y 2025.</b><p>Es el ${nf(per / cb.bosque2000 * 100, 1)} % de lo que había en 2000. El peor año fue 2001, con ${nf(cb.perdida[2001])}. <a href="#coberturas">Ver dónde</a></p></li>
<li><b>Solo hay una estación de lluvia dentro del municipio.</b><p>Llanos de San Juan estuvo parada en 2019 y no alcanza la meta de calidad por muy poco. Se usa con esa advertencia. <a href="#datos">Ver la calidad de los datos</a></p></li></ul></div></section>
<section class="blo gris"><div class="env"><h2>Qué tan seguro es cada número</h2><div class="tres"><div class="caja"><h3>${CLASE.med}</h3><p>Un aparato o una persona lo leyó en el sitio. Son los datos diarios de lluvia y de caudal del IDEAM.</p></div><div class="caja"><h3>${CLASE.rec}</h3><p>Faltaba el dato y se completó con estaciones vecinas. En Llanos de San Juan es el 29 % de los días desde 1980.</p></div><div class="caja"><h3>${CLASE.cal}</h3><p>Sale de una fórmula o de un mapa. Así se obtienen la evapotranspiración y el caudal de las quebradas sin estación.</p></div></div><p class="nota" style="margin-top:20px">Los caudales calculados sirven para comparar y priorizar. Antes de diseñar una obra o pedir una concesión hay que medir la quebrada.</p></div></section>`;
  const m = ponMapa($('.mi-m', c), TEMAS[0].e, { ver: { pitch: 48 } });
  $$('.lista button', c).forEach(b => b.onclick = () => { $$('.lista button', c).forEach(x => x.setAttribute('aria-pressed', x === b)); const t = TEMAS[+b.dataset.i]; m.pon(t.e); $('#mas', c).href = t.p; });
  $('.hero .nar', c).onclick = () => abrirVista('territorio');
  return () => m.fin();
};
