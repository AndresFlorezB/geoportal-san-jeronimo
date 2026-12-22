import { $, $$ } from './nucleo.js';
import { pista } from './graficas.js';
import inicio from './v-inicio.js'; import mapa, { llevar } from './v-mapa.js'; import fuentes from './v-fuentes.js';
import { municipio, coberturas, areas } from './v-territorio.js'; import { clima, cuencas, concesiones, calidad } from './v-agua.js'; import { priorizados, cronograma } from './v-proyecto.js';
const rutas = { inicio, mapa, municipio, clima, cuencas, priorizados, concesiones, coberturas, areas, cronograma, datos: calidad, fuentes, satelite: c => import('./v-satelite.js').then(m => m.default(c)) };
const NOMBRES = { inicio: 'Inicio', municipio: 'Municipio', clima: 'Clima', cuencas: 'Cuencas', priorizados: 'Acueductos priorizados', concesiones: 'Concesiones', coberturas: 'Coberturas', areas: 'DRMI', satelite: 'Desde satélite', cronograma: 'Cronograma', datos: 'Calidad de los datos', fuentes: 'Métodos y fuentes', mapa: 'Mapa' };
const V = $('#vista'); let fin = null, turno = 0;
async function ir(e) {
  const h = location.hash.slice(1) || 'inicio'; if (!rutas[h]) { document.getElementById(h)?.scrollIntoView(); return; }
  const t = ++turno; fin?.(); fin = null; pista(null); document.body.classList.toggle('en-mapa', h === 'mapa'); $('#menu').classList.remove('abierto'); $('#abre').setAttribute('aria-expanded', false);
  $$('#menu a').forEach(a => a.getAttribute('href') === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const c = document.createElement('div'); c.className = 'pag'; c.innerHTML = '<p class="env" style="padding-block:12vh">Cargando…</p>'; if (e) V.style.minHeight = V.offsetHeight + 'px'; V.replaceChildren(c); scrollTo({ top: 0, behavior: 'instant' });
  try { const r = await rutas[h](c); if (t !== turno) return r?.(); fin = r; } catch (x) { console.error(x); if (t === turno) c.innerHTML = '<div class="env error"><h1>No se pudo cargar esta página</h1><p>Revise la conexión y vuelva a intentarlo.</p><p><a class="bt" href="#inicio">Volver al inicio</a></p></div>'; }
  V.style.minHeight = ''; if (e && h !== 'mapa') V.focus({ preventScroll: true });
}
V.addEventListener('click', e => { if (e.target.closest('.mbot a[href="#mapa"]')) llevar(); });
$('#abre').onclick = e => { const a = $('#menu').classList.toggle('abierto'); e.currentTarget.setAttribute('aria-expanded', a); };
$('#menu').onclick = e => { if (e.target.closest('a')) { $('#menu').classList.remove('abierto'); $('#abre').setAttribute('aria-expanded', false); } };
$('#pie').innerHTML = `<div class="env"><div class="pie-t"><img class="marca" src="fotos/logo.webp" width="198" height="240" alt="Logo del proyecto San Jerónimo: Agua, Vida y Territorio"><div><p><b>Geoportal hidroclimático de San Jerónimo, Antioquia.</b> Diciembre de 2026.</p><p style="margin-top:10px">Sirve para entender el territorio, comparar cuencas y decidir dónde medir. No reemplaza aforos, visitas de campo, permisos ni diseños. Las bocatomas y las concesiones tienen ubicación aproximada.</p></div></div><nav aria-label="Pie">${Object.entries(NOMBRES).map(([k, n]) => `<a href="#${k}">${n}</a>`).join('')}</nav></div>`;
addEventListener('hashchange', ir); ir();
