/* Mapa 3D compartido por todas las páginas. Relieve, límites, ríos, capas del catálogo y superficies de clima. */
import { datos, capa, cota } from './nucleo.js';
import { porId, CLIMA } from './catalogo.js';
const ml = window.maplibregl;
export const caja = document.createElement('div'); caja.className = 'lienzo-mapa';
export let mapa = null, base = 'relieve'; let listo = null, clima = null, sat = null, S = null;
const oy = new Set(); export const alCambiar = f => (oy.add(f), () => oy.delete(f)); const avisa = () => oy.forEach(f => f());
export const activas = []; const opac = new Map();
export const SJ = [[-75.7815, 6.3606], [-75.6428, 6.5089]];
export const BASES = { relieve: 'Relieve', satelite: 'Satélite', claro: 'Claro' };
export const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const limites = { veredas: true, municipios: true, rios: true, toponimos: true };
const RAMPA = ['interpolate', ['linear'], ['elevation'], 300, '#35604f', 700, '#4d7a5e', 1200, '#7c9c72', 1700, '#b0b98a', 2200, '#d3cda6', 2600, '#e6dfc6', 3000, '#f6f3ea'];
const CLARA = ['interpolate', ['linear'], ['elevation'], 300, '#f3f5f2', 3000, '#ffffff'];

/* Las teselas y las superficies salen de los archivos de esta misma página. */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
async function superficie(k) {
  const d = await datos('clima'), g = d.mallas[k], { p, r: [a, b] } = CLIMA[k], P = p.map(rgb), c = Object.assign(document.createElement('canvas'), { width: g.w, height: g.h }), x = c.getContext('2d'), im = x.createImageData(g.w, g.h);
  g.v.forEach((v, i) => { const t = Math.max(0, Math.min(.9999, (v / g.m - a) / (b - a))) * (P.length - 1), j = Math.floor(t), f = t - j; for (let q = 0; q < 3; q++) im.data[i * 4 + q] = P[j][q] + (P[j + 1][q] - P[j][q]) * f; im.data[i * 4 + 3] = v < -9000 ? 0 : 255; });
  x.putImageData(im, 0, 0); return (await new Promise(r => c.toBlob(r))).arrayBuffer();
}
ml?.addProtocol('sj', async ({ url }) => {
  const p = url.slice(5); if (p.startsWith('clima/')) return { data: await superficie(p.slice(6)) }; if (p.startsWith('satelite/')) return { data: await S.dibuja(p.slice(9)) };
  const r = await fetch(p); if (!r.ok) throw Error('Falta ' + p); return { data: await r.arrayBuffer() };
});
const dem = { type: 'raster-dem', tiles: ['sj://relieve/{z}/{x}/{y}.webp'], encoding: 'terrarium', tileSize: 512, minzoom: 8, maxzoom: 12, bounds: [-75.9374, 6.228, -75.4982, 6.6645] };
const vacio = { type: 'FeatureCollection', features: [] }, Z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], F = ['Archivo'];
const TOPO = ['match', ['get', 'o'], 0, '#7a4a12', 3, '#5a3f86', '#4a5450'];
const halo = { 'text-color': '#0f2a24', 'text-halo-color': 'rgba(255,255,255,.95)', 'text-halo-width': 1.7 };

export function iniciar() {
  return listo ??= (async () => {
    if (!ml) return null;
    const [mu, ve, mus, et, ri, rn, tp] = await Promise.all(['municipio', 'veredas', 'municipios_lim', 'etiquetas', 'rios', 'rios_nombres', 'toponimos'].map(capa));
    await document.fonts?.load('500 16px Archivo').catch(() => 0);
    const g = mu.features[0].geometry, an = g.type === 'Polygon' ? [g.coordinates[0]] : g.coordinates.map(p => p[0]), gj = data => ({ type: 'geojson', data });
    try {
      mapa = new ml.Map({
        container: caja, bounds: SJ, fitBoundsOptions: { padding: 30 }, maxPitch: 75, minZoom: 9.6, maxZoom: 17, maxBounds: [[-76.02, 6.13], [-75.4, 6.74]], attributionControl: false, canvasContextAttributes: { antialias: true, preserveDrawingBuffer: true },
        locale: { 'AttributionControl.ToggleAttribution': 'Fuentes del mapa', 'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl y la rueda para acercar el mapa', 'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ y la rueda para acercar el mapa', 'CooperativeGesturesHandler.MobileHelpText': 'Use dos dedos para mover el mapa' },
        style: {
          version: 8, sky: { 'sky-color': '#cfe0e6', 'horizon-color': '#eef3f1', 'fog-color': '#eef3f1', 'fog-ground-blend': .7, 'horizon-fog-blend': .6, 'sky-horizon-blend': .7 },
          sources: {
            dem: { ...dem, attribution: 'Relieve Copernicus GLO-30' }, sombra: { ...dem },
            sat: { type: 'raster', tiles: ['sj://sat/{z}/{x}/{y}.webp'], tileSize: 512, minzoom: 9, maxzoom: 13, bounds: [-75.8935, 6.2717, -75.4981, 6.5772], attribution: 'Imagen Sentinel-2, 15 de febrero de 2024' },
            muni: gj(mu), ver: gj(ve), mus: gj(mus), et: gj(et), rios: gj(ri), riosn: gj(rn), top: gj(tp), sel: gj(vacio), dib: gj(vacio),
            fuera: gj({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[-80, 3], [-70, 3], [-70, 11], [-80, 11], [-80, 3]], ...an] } })
          },
          layers: [
            { id: 'fondo', type: 'background', paint: { 'background-color': '#dfe6e1' } },
            { id: 'hipso', type: 'color-relief', source: 'sombra', paint: { 'color-relief-color': RAMPA } },
            { id: 'sat', type: 'raster', source: 'sat', layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 0 } },
            { id: 'sombreado', type: 'hillshade', source: 'sombra', paint: { 'hillshade-method': 'multidirectional', 'hillshade-exaggeration': .36, 'hillshade-shadow-color': Array(4).fill('#17342b'), 'hillshade-highlight-color': Array(4).fill('#ffffff'), 'hillshade-illumination-direction': [270, 315, 0, 45], 'hillshade-illumination-altitude': [35, 35, 35, 35] } },
            { id: 'tope-raster', type: 'background', layout: { visibility: 'none' } },
            { id: 'rios-b', type: 'line', source: 'rios', filter: ['>=', ['get', 'a'], ['step', ['zoom'], 3, 10.8, 1, 11.8, .3, 12.8, 0]], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#2477b3', 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 9, ['interpolate', ['linear'], ['get', 'a'], 0, .3, 5, 1, 60, 2, 240, 2.8], 14, ['interpolate', ['linear'], ['get', 'a'], 0, .9, 5, 2.2, 60, 4.2, 240, 6]] } },
            { id: 'fuera', type: 'fill', source: 'fuera', paint: { 'fill-color': '#eef2ef', 'fill-opacity': .55 } },
            { id: 'tope-temas', type: 'background', layout: { visibility: 'none' } },
            { id: 'v-l', type: 'line', source: 'ver', layout: { 'line-join': 'round' }, paint: { 'line-color': '#24443a', 'line-opacity': .75, 'line-width': Z(9, .7, 12, 1.2, 15, 2.2) } },
            { id: 'm-l', type: 'line', source: 'mus', layout: { 'line-join': 'round' }, paint: { 'line-color': '#24443a', 'line-width': Z(9, 1.2, 14, 2.2), 'line-dasharray': [6, 2, 1, 2] } },
            { id: 'muni', type: 'line', source: 'muni', layout: { 'line-join': 'round' }, paint: { 'line-color': '#10332b', 'line-width': Z(9, 1.8, 14, 3.4) } },
            { id: 'sel-f', type: 'fill', source: 'sel', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#f39a1a', 'fill-opacity': .2 } },
            { id: 'sel-l', type: 'line', source: 'sel', filter: ['!=', ['geometry-type'], 'Point'], paint: { 'line-color': '#e07b1a', 'line-width': 3.2 } },
            { id: 'sel-p', type: 'circle', source: 'sel', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 12, 'circle-color': 'transparent', 'circle-stroke-color': '#e07b1a', 'circle-stroke-width': 3 } },
            /* Toponimia: los cerros y altos aparecen primero; las escuelas y los sitios, solo de cerca. */
            { id: 't-p', type: 'circle', source: 'top', minzoom: 11.2, filter: ['<=', ['get', 'o'], ['step', ['zoom'], 0, 11.8, 2, 12.9, 4]], paint: { 'circle-radius': Z(11, 2, 15, 3.6), 'circle-color': TOPO, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1 } },
            { id: 't-t', type: 'symbol', source: 'top', minzoom: 11.2, filter: ['<=', ['get', 'o'], ['step', ['zoom'], 0, 11.8, 2, 12.9, 4]], layout: { 'text-field': ['get', 'n'], 'text-font': F, 'text-size': Z(11.2, 11, 15, 13.5), 'text-max-width': 8, 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': .55, 'text-justify': 'auto', 'text-padding': 3, 'symbol-sort-key': ['+', ['get', 'o'], ['get', 'f']] }, paint: { ...halo, 'text-color': TOPO } },
            { id: 'rios-t', type: 'symbol', source: 'riosn', minzoom: 10.8, filter: ['>=', ['get', 'a'], ['step', ['zoom'], 8, 11.8, 3, 12.6, 0]], layout: { 'symbol-placement': 'line', 'symbol-spacing': 380, 'text-field': ['get', 'n'], 'text-font': F, 'text-size': 13, 'text-letter-spacing': .02, 'text-max-angle': 60 }, paint: { ...halo, 'text-color': '#0f4f7a' } },
            { id: 'v-t', type: 'symbol', source: 'et', minzoom: 10.7, filter: ['==', ['get', 'k'], 'v'], layout: { 'text-field': ['get', 'n'], 'text-font': F, 'text-size': Z(10.7, 11.5, 14, 15.5), 'text-max-width': 7, 'text-padding': 2, 'symbol-sort-key': ['-', ['coalesce', ['get', 'a'], 0]] }, paint: { ...halo, 'text-color': '#24443a' } },
            { id: 'c-p', type: 'circle', source: 'et', filter: ['==', ['get', 'k'], 'c'], paint: { 'circle-radius': Z(9, 4, 14, 8), 'circle-color': '#0f2a24', 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } },
            { id: 'c-t', type: 'symbol', source: 'et', filter: ['==', ['get', 'k'], 'c'], layout: { 'text-field': 'San Jerónimo\ncasco urbano', 'text-font': F, 'text-size': Z(9.6, 12.5, 14, 17), 'text-anchor': 'left', 'text-justify': 'left', 'text-offset': [.8, 0] }, paint: { ...halo, 'text-halo-width': 2.2 } },
            { id: 'm-t', type: 'symbol', source: 'et', filter: ['==', ['get', 'k'], 'm'], layout: { 'text-field': ['get', 'n'], 'text-font': F, 'text-size': Z(9.6, 14, 13, 20), 'text-letter-spacing': .04, 'text-max-width': 8 }, paint: { ...halo, 'text-halo-width': 2.2 } },
            { id: 'dib-f', type: 'fill', source: 'dib', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#0f2a24', 'fill-opacity': .12 } },
            { id: 'dib-l', type: 'line', source: 'dib', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': '#0f2a24', 'line-width': 2.5, 'line-dasharray': [2, 1.2] } },
            { id: 'dib-p', type: 'circle', source: 'dib', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 5, 'circle-color': '#fff', 'circle-stroke-color': '#0f2a24', 'circle-stroke-width': 2.5 } }
          ], terrain: { source: 'dem', exaggeration: 1.3 }
        }
      });
    } catch { mapa = null; return null; }
    mapa.addControl(new ml.AttributionControl({ compact: true }), 'bottom-right');
    await new Promise(r => mapa.loaded() ? r() : mapa.once('load', r));
    if (innerWidth < 700) caja.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
    caja.classList.add('listo'); new ResizeObserver(() => { if (caja.clientWidth && caja.clientHeight) mapa.resize(); }).observe(caja); return mapa;
  })();
}
/* Lleva el mapa al contenedor de la página. Devuelve null si el navegador no puede dibujarlo. */
export async function montar(el, { rueda = false } = {}) {
  el.append(caja); const m = await iniciar(); if (!el.isConnected) return null;
  if (!m) { caja.remove(); el.innerHTML = '<div class="sinmapa"><p>Este navegador no pudo dibujar el mapa 3D. Las cifras, gráficas y tablas de la página sí funcionan.</p></div>'; return null; }
  m.resize(); m.stop(); m.cooperativeGestures[rueda ? 'disable' : 'enable'](); return m;
}
export function encuadrar(b, { padding = 30, pitch = 0, bearing = 0, duration = 1300, maxZoom = 14.5 } = {}) {
  const k = mapa.cameraForBounds(b, { padding, bearing, maxZoom }); if (!k) return;
  mapa.easeTo({ ...k, zoom: k.zoom + (pitch > 30 ? .15 : 0), pitch, bearing, padding: { top: 0, bottom: 0, left: 0, right: 0 }, duration: calma ? 0 : duration });
}
export const verTodo = o => encuadrar(SJ, o);
export function verLimites(k, v) { limites[k] = v; for (const l of { municipios: ['m-l', 'm-t'], veredas: ['v-l', 'v-t'], rios: ['rios-b', 'rios-t'], toponimos: ['t-p', 't-t'] }[k]) mapa.setLayoutProperty(l, 'visibility', v ? 'visible' : 'none'); avisa(); }
export function ponerBase(b) {
  base = b; const s = b === 'satelite';
  mapa.setLayoutProperty('sat', 'visibility', s ? 'visible' : 'none'); mapa.setLayoutProperty('hipso', 'visibility', s ? 'none' : 'visible'); mapa.setPaintProperty('hipso', 'color-relief-color', b === 'claro' ? CLARA : RAMPA); mapa.setLayoutProperty('sombreado', 'visibility', s ? 'none' : 'visible');
  mapa.setPaintProperty('fuera', 'fill-opacity', s ? .25 : .55); for (const l of ['v-l', 'm-l', 'muni']) mapa.setPaintProperty(l, 'line-color', s ? '#ffffff' : l === 'muni' ? '#10332b' : '#24443a'); mapa.setPaintProperty('rios-b', 'line-color', s ? '#7cc7f0' : '#2477b3'); avisa();
}
/* Capas */
const col = c => typeof c.c === 'string' ? c.c : ['match', ['get', c.k], ...Object.entries(c.c).flat(), '#9aa3a0'], OP = { pol: .42, lin: .95, pun: .95, img: .85 };
export const opDef = c => opac.get(c.id) ?? c.o ?? OP[c.t];
const orden = { img: 0, pol: 1, lin: 2, pun: 3 };
const sobre = t => { if (t === 'img') return 'tope-raster'; const ls = mapa.getStyle().layers, a = ls.findIndex(l => l.id === 'tope-temas'), b = ls.findIndex(l => l.id === 'v-l'); for (let i = a + 1; i < b; i++) { const c = porId.get((ls[i].source || '').slice(2)); if (c && orden[c.t] > orden[t]) return ls[i].id; } return t === 'pun' ? 'rios-t' : 'v-l'; };
const pend = new Map();
export async function activar(id, on = true) {
  const c = porId.get(id); if (!c || !mapa) return; pend.set(id, on); const i = activas.indexOf(id), s = 'c-' + id;
  if (!on) { if (i < 0) return; activas.splice(i, 1); mapa.getStyle().layers.filter(l => l.source === s || l.source === s + '-e').forEach(l => mapa.removeLayer(l.id)); mapa.removeSource(s); if (mapa.getSource(s + '-e')) mapa.removeSource(s + '-e'); nombres(); return avisa(); }
  if (i >= 0) return; const d = c.t === 'img' ? null : await capa(c.a || id); if (!pend.get(id) || activas.includes(id)) return; activas.unshift(id);
  const o = opDef(c), L = (k, type, paint, extra = {}) => mapa.addLayer({ id: s + k, type, source: s, ...extra, paint }, sobre(c.t));
  if (c.t === 'img') { const [w, y, e, n] = c.b; mapa.addSource(s, { type: 'image', url: `sj://capas/${id}.webp`, coordinates: [[w, n], [e, n], [e, y], [w, y]] }); L('-r', 'raster', { 'raster-opacity': o, 'raster-resampling': 'nearest', 'raster-fade-duration': 0 }); return avisa(); }
  mapa.addSource(s, { type: 'geojson', data: d, generateId: true });
  if (c.t === 'pol') { L('-f', 'fill', { 'fill-color': col(c), 'fill-opacity': o }); L('-l', 'line', { 'line-color': col(c), 'line-width': c.fin ? .3 : Z(9, 1.1, 14, 2.4), 'line-opacity': Math.min(1, o * 2.2) }); }
  if (c.t === 'lin') L('-l', 'line', { 'line-color': col(c), 'line-opacity': o, 'line-width': c.fino ? Z(9, .5, 14, 1.4) : Z(9, 1.3, 14, 3) }, { layout: { 'line-join': 'round', 'line-cap': 'round' } });
  if (c.t === 'pun') L('-p', 'circle', { 'circle-color': col(c), 'circle-opacity': o, 'circle-stroke-opacity': o, 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.6, 'circle-radius': c.tam ? ['interpolate', ['linear'], ['zoom'], 10, ['interpolate', ['linear'], ['sqrt', ['coalesce', ['get', c.tam], 0]], 0, 3, 8, 15], 15, ['interpolate', ['linear'], ['sqrt', ['coalesce', ['get', c.tam], 0]], 0, 6, 8, 30]] : Z(9.6, d.features.length > 100 ? 3 : 5, 15, 9) });
  /* Las capas con nombre propio de vereda rotulan una sola vez, en el punto de la vereda. */
  if (c.nv) { const et = (await capa('etiquetas')).features; if (!activas.includes(id) || mapa.getSource(s + '-e')) return; mapa.addSource(s + '-e', { type: 'geojson', data: { type: 'FeatureCollection', features: d.features.map(f => ({ type: 'Feature', properties: f.properties, geometry: et.find(e => e.properties.k === 'v' && e.properties.n === f.properties.R0).geometry })) } }); }
  if (c.r) mapa.addLayer({ id: s + '-t', type: 'symbol', source: c.nv ? s + '-e' : s, ...(c.rz ? { minzoom: c.rz } : {}), paint: { ...halo, 'text-halo-width': 2 }, layout: { 'text-field': ['to-string', ['get', c.r]], 'text-font': F, 'text-size': 13, 'text-max-width': c.nv ? 11 : 9, ...(c.nv ? { 'text-size': 12.5, 'text-padding': 0, 'text-variable-anchor': ['center', 'bottom', 'top', 'left', 'right'], 'text-radial-offset': .9, 'text-justify': 'auto' } : c.t === 'pun' ? { 'text-anchor': 'top', 'text-offset': [0, .8] } : c.t === 'lin' ? { 'symbol-placement': 'line' } : {}) } });
  nombres(); avisa();
}
/* Cuando una capa ya rotula sus veredas, el mapa base no las repite. */
const nombres = () => { const q = activas.flatMap(id => porId.get(id).nv || []); mapa.setFilter('v-t', q.length ? ['all', ['==', ['get', 'k'], 'v'], ['!', ['in', ['get', 'n'], ['literal', q]]]] : ['==', ['get', 'k'], 'v']); };
export function opacidad(id, v) { opac.set(id, v); const P = { fill: ['fill-opacity', v], line: ['line-opacity', porId.get(id).t === 'pol' ? Math.min(1, v * 2.2) : v], circle: ['circle-opacity', v], raster: ['raster-opacity', v] }; mapa.getStyle().layers.filter(l => l.source === 'c-' + id).forEach(l => { if (P[l.type]) mapa.setPaintProperty(l.id, ...P[l.type]); if (l.type === 'circle') mapa.setPaintProperty(l.id, 'circle-stroke-opacity', v); }); }
export const climaActual = () => clima;
export async function ponerClima(k) {
  clima = k; if (!mapa) return; if (k && sat) ponerSat(null); const s = mapa.getSource('clima');
  if (!k) { if (s) { mapa.removeLayer('clima'); mapa.removeSource('clima'); } return avisa(); }
  const [w, y, e, n] = (await datos('clima')).bounds; if (clima !== k) return;
  if (mapa.getSource('clima')) mapa.getSource('clima').updateImage({ url: 'sj://clima/' + k });
  else { mapa.addSource('clima', { type: 'image', url: 'sj://clima/' + k, coordinates: [[w, n], [e, n], [e, y], [w, y]] }); mapa.addLayer({ id: 'clima', type: 'raster', source: 'clima', paint: { 'raster-opacity': .8, 'raster-fade-duration': 0 } }, 'tope-raster'); } avisa();
}
export async function valorClima(lon, lat) {
  const d = await datos('clima'), [w, s, e, n] = d.bounds, o = {}; if (lon < w || lon >= e || lat <= s || lat > n) return null;
  for (const [k, g] of Object.entries(d.mallas)) { const v = g.v[Math.floor((n - lat) / (n - s) * g.h) * g.w + Math.floor((lon - w) / (e - w) * g.w)]; o[k] = v === undefined || v < -9000 ? null : v / g.m; } return o;
}
/* Análisis satelital: una sola capa a la vez. Su código y sus imágenes se cargan solo al encenderla. */
let tS = 0; const quitaSat = q => { for (const l of ['sat-r', 'sat-f', 'sat-l', 'sat-p']) if (mapa.getLayer(l) && (!q || (q === 'r') === (l === 'sat-r'))) mapa.removeLayer(l); for (const s of ['sat-r', 'sat-v']) if (mapa.getSource(s) && (!q || (q === 'r') === (s === 'sat-r'))) mapa.removeSource(s); };
export const satActual = () => sat && { id: sat.id, k: sat.k, nor: sat.nor, o: sat.o };
export const satEstado = () => sat?.e;
export const satelital = async () => S ??= await import('./satelite.js');
export async function ponerSat(e) {
  const t = ++tS; if (!mapa) return; if (!e) { if (!sat) return; sat = null; quitaSat(); return avisa(); }
  sat = { ...e, e: 'carga' };
  try {
    await satelital(); if (t !== tS) return; const n = S.completa(e), c = S.satPorId.get(n.id); sat = { ...n, e: 'carga' }; if (clima) await ponerClima(null); avisa(); const d = await S.prepara(n); if (t !== tS) return;
    if (c.vec) {
      quitaSat('r'); if (mapa.getSource('sat-v')) mapa.getSource('sat-v').setData(d); else {
        mapa.addSource('sat-v', { type: 'geojson', data: d }); const Q = Object.values(S.QUEMA), col = ['case', ['==', ['get', 's'], 1], Q[1], Q[0]], pol = ['!', ['has', 'foco']];
        mapa.addLayer({ id: 'sat-f', type: 'fill', source: 'sat-v', filter: pol, paint: { 'fill-color': col, 'fill-opacity': n.o } }, 'v-l'); mapa.addLayer({ id: 'sat-l', type: 'line', source: 'sat-v', filter: pol, paint: { 'line-color': col, 'line-width': Z(9, 1.2, 14, 2.2) } }, 'v-l');
        mapa.addLayer({ id: 'sat-p', type: 'circle', source: 'sat-v', filter: ['has', 'foco'], paint: { 'circle-color': Q[2], 'circle-radius': Z(9.6, 5, 15, 10), 'circle-stroke-color': '#0f2a24', 'circle-stroke-width': 1.6 } }, 'rios-t');
      }
    } else {
      quitaSat('v'); const q = { url: S.direccion(n), coordinates: S.MARCOS[S.marcoDe(n)] };
      if (mapa.getSource('sat-r')) mapa.getSource('sat-r').updateImage(q); else { mapa.addSource('sat-r', { type: 'image', ...q }); mapa.addLayer({ id: 'sat-r', type: 'raster', source: 'sat-r', paint: { 'raster-opacity': n.o, 'raster-fade-duration': 0 } }, 'tope-raster'); }
    }
    opacidadSat(n.o); sat = { ...n, e: 'lista' }; avisa();
  } catch (x) { console.error(x); if (t !== tS) return; quitaSat(); sat = { ...sat, e: 'falla' }; avisa(); }
}
export function opacidadSat(v) { if (sat) sat.o = v; if (mapa.getLayer('sat-r')) mapa.setPaintProperty('sat-r', 'raster-opacity', v); if (mapa.getLayer('sat-f')) mapa.setPaintProperty('sat-f', 'fill-opacity', v); }
/* Lo que dice la capa satelital en un punto: {n: nombre, f: fecha, t: [textos], c: capa}. */
export async function leerSat(p, { lng, lat }) {
  if (!sat || !S || !S.satPorId.has(sat.id)) return null; const e = sat, c = S.satPorId.get(e.id), o = { n: S.nombre(e), f: S.fecha(e), c, t: [] };
  if (c.vec) { const ls = ['sat-p', 'sat-f'].filter(l => mapa.getLayer(l)); o.t = ls.length ? [...new Set(mapa.queryRenderedFeatures([[p.x - 5, p.y - 5], [p.x + 5, p.y + 5]], { layers: ls }).map(f => S.lectura(f.properties)))].slice(0, 4) : []; } else if (!c.img) o.t = [S.texto(e, await S.valor(e, lng, lat))];
  return o;
}
/* Deja el mapa exactamente como lo pide una página. */
let tE = 0;
export async function escena({ capas = [], clima: k = null, base: b = 'relieve', ver, sat: st = null } = {}) {
  if (!mapa) return; const t = ++tE; for (const id of pend.keys()) if (!capas.includes(id)) pend.set(id, false); marcar([]); dibujar([]); for (const q of ['veredas', 'municipios', 'rios', 'toponimos']) if (!limites[q]) verLimites(q, true); if (base !== b) ponerBase(b);
  for (const id of [...activas]) if (!capas.includes(id)) await activar(id, false); for (const id of capas) { if (t !== tE) return; await activar(id); } if (t !== tE) return; if (clima !== k) await ponerClima(k); if (ver) verTodo(ver); if (t === tE) await ponerSat(st);
}
export function identificar(p) {
  const r = 5, ls = mapa.getStyle().layers.filter(l => (l.source || '').startsWith('c-') && l.type !== 'symbol' && l.type !== 'raster').map(l => l.id), v = new Set(), o = [];
  if (ls.length) for (const f of mapa.queryRenderedFeatures([[p.x - r, p.y - r], [p.x + r, p.y + r]], { layers: ls })) { const id = f.source.slice(2), k = id + JSON.stringify(f.properties); if (v.has(k)) continue; v.add(k); o.push({ id, p: f.properties, g: f.geometry }); if (o.length > 24) break; } return o;
}
const dentro = (p, r) => { let d = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) d = !d; return d; };
export const enGeo = (p, { type, coordinates: c }) => (type === 'Polygon' ? [c] : c).some(a => dentro(p, a[0]) && !a.slice(1).some(h => dentro(p, h)));
export async function lugar(lon, lat) {
  const p = [lon, lat], [y, mu, ve] = await Promise.all(['municipio', 'municipios', 'veredas'].map(capa));
  return { municipio: enGeo(p, y.features[0].geometry) ? 'San Jerónimo' : mu.features.find(f => enGeo(p, f.geometry))?.properties.Municipio, vereda: ve.features.find(f => enGeo(p, f.geometry))?.properties.Vereda };
}
const pon = (s, fs) => mapa?.getSource(s).setData({ type: 'FeatureCollection', features: fs });
export const marcar = gs => pon('sel', gs.map(g => ({ type: 'Feature', properties: {}, geometry: g })));
export const dibujar = fs => pon('dib', fs);
/* Leyenda en HTML de lo que está encendido. */
export function leyenda({ esc, nf }) {
  let h = ''; if (clima) { const v = CLIMA[clima]; h += `<b>${v.l} (${v.u})</b><div class="rampa" style="background:linear-gradient(90deg,${v.p.join()})"></div><p class="ex"><span>${nf(v.r[0])}</span><span>${nf(v.r[1])}</span></p>`; }
  if (sat && S?.satPorId.has(sat.id)) h += S.leyenda(sat);
  for (const id of activas) { const c = porId.get(id), s = x => `<span class="${c.t === 'pun' ? 'pt' : c.t === 'lin' ? 'l' : 'cu'}" style="background:${x}"></span>`; h += typeof c.c === 'string' ? `<p>${s(c.c)}${esc(c.n)}</p>` : `<b>${esc(c.n)}</b>` + Object.entries(c.c).map(([n, x]) => `<p>${s(x)}${esc(c.eti?.[n] || n)}</p>`).join(''); }
  return h;
}
export { cota };
