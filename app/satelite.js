/* Análisis satelital: catálogo de capas, colores y lectura de valores.
   Este archivo y sus imágenes se cargan solo cuando alguien enciende una de estas capas. */
import { nf, esc, signo } from './nucleo.js';
const R = {
  verde: ['#efe3c8', '#d9c98f', '#a9bd6a', '#5f9e4e', '#1f7a43', '#0a4a33'], agua: ['#7a3d08', '#bf812d', '#ead5a4', '#f1efe4', '#9fd3cb', '#35978f', '#0b4f57'], ica: ['#7a3d08', '#c98a37', '#f0dfb6', '#a8d5d0', '#3c8fb0', '#123f7a'],
  dif: ['#8a3a06', '#d9823b', '#f6dcc0', '#f4f3ee', '#bcd9e8', '#4a90bf', '#134b85'], cambio: ['#8e0f56', '#d65f9d', '#f3cfe2', '#f5f4f0', '#cfe6b4', '#6aab3c', '#23620f'], calor: ['#fff3c4', '#fdc66b', '#f58b3a', '#d9452b', '#9a1636', '#4a0b35'],
  ariz: ['#a5480f', '#dc9a4c', '#f2e2b6', '#b9ddd6', '#4f9fc0', '#154f8c'], rio: ['#f4efd9', '#c3ddd0', '#7bbdc6', '#3a8bb8', '#15568f', '#0c2f5c'], suelo: ['#0a4a33', '#7fae62', '#e9dfb6', '#d0924b', '#8a3f12'], quema: ['#5b0b1e', '#b5352a', '#ec9a55', '#f3e6c2', '#8fbf7f', '#1f6b43']
};
const EPOCA = { DEFM: 'dic a mar', AM: 'abr a may', JJA: 'jun a ago', SON: 'sep a nov' };
const temporadas = Array.from({ length: 41 }, (_, i) => (2017 + (i >> 2)) + Object.keys(EPOCA)[i % 4]), anios = [...Array.from({ length: 6 }, (_, i) => 1986 + i), ...Array.from({ length: 31 }, (_, i) => 1996 + i)];
const porEpoca = n => temporadas.map(k => ({ k, u: `s_${n}_${k}`, s: k.slice(4), l: k === '2027DEFM' ? 'Diciembre de 2026' : `${EPOCA[k.slice(4)][0].toUpperCase()}${EPOCA[k.slice(4)].slice(1)} de ${k.slice(0, 4)}` }));
const porAnio = n => anios.map(y => ({ k: String(y), u: `l_${n}_${y}`, l: 'Año ' + y }));
const tres = n => [['NORMAL', 'Agosto a octubre, lo normal'], ['SEQ26', 'Agosto a octubre de 2026, la sequía'], ['REC26', 'Noviembre y diciembre de 2026']].map(([k, l]) => ({ k, u: `x_${n}_${k}`, l }));
const S20 = 'Sentinel-2 de Copernicus, 20 m', L30 = 'Landsat, 30 m', HOJA = 'Muestra el agua de la hoja, no la del suelo. No hay medición de campo.', AIRE = 'Calculado con lluvia de estaciones y temperatura, en cuadros de 250 m.';
/* id, n: nombre, c: nombre corto, f: fechas, r: rango, p: paleta, u: unidad, lo/hi: extremos, g: marco (S Sentinel, L Landsat, C clima), d: decimales, q: para qué sirve, cl: clase, av: salvedad, fu: fuente. */
export const TEMAS = [
  { id: 'humedad', n: 'Humedad', c: [
    { id: 'ndii', n: 'Agua en las hojas (NDII), 2017 a 2026', c: 'Agua en las hojas', f: porEpoca('NDII'), r: [-.3, .6], p: 'agua', u: 'NDII', lo: 'seco', hi: 'con agua', g: 'S', nor: 'NDII', q: 'Cuando la raíz no encuentra agua, la hoja se seca y este número baja. Es la mejor pista de humedad que da el satélite aquí.', av: HOJA, fu: S20 },
    { id: 'ica', n: 'Condición de agua, de 0 a 100', c: 'Condición de agua', f: porEpoca('NDII'), r: [0, 100], p: 'ica', u: 'de 100', lo: '0: lo más seco visto ahí', hi: '100: lo más húmedo', g: 'S', ica: 1, d: 0, q: 'Compara cada punto con su propia historia desde 2017. Un potrero se compara con ese mismo potrero, no con un bosque.', av: 'Es una escala relativa de la vegetación. No es el porcentaje de agua en el suelo.', fu: S20 },
    { id: 'ndiil', n: 'Agua en las hojas por año (NDII), 1986 a 2026', c: 'Agua en las hojas', f: porAnio('NDII'), r: [-.3, .6], p: 'agua', u: 'NDII', lo: 'seco', hi: 'con agua', g: 'L', q: 'La misma medida con los satélites Landsat, un mapa por año.', av: HOJA, fu: L30 },
    { id: 'tndii', n: 'Cambio del agua en las hojas en 40 años', c: 'Cambio del NDII', f: [{ k: 't', u: 't_NDII', l: 'De 1986 a 2026' }], r: [-.08, .08], p: 'cambio', u: 'NDII por década', lo: 'bajó', hi: 'subió', g: 'L', sg: 1, d: 3, q: 'Sube sobre todo donde creció rastrojo y bosque. Es más hoja, no más lluvia.', av: HOJA, fu: L30 },
    { id: 'msi', n: 'Estrés por falta de agua (MSI)', c: 'Estrés por falta de agua', f: tres('MSI'), r: [.2, 1.8], p: 'suelo', u: 'MSI', lo: 'sin estrés', hi: 'mucho estrés', g: 'S', q: 'Entre más alto, más sed tiene la planta.', av: HOJA, fu: S20 },
    { id: 'nmdi', n: 'Sequía de suelo y planta (NMDI)', c: 'Sequía de suelo y planta', f: tres('NMDI'), r: [.2, .8], p: 'agua', u: 'NMDI', lo: 'seco', hi: 'húmedo', g: 'S', q: 'Combina dos colores infrarrojos que el agua absorbe.', av: HOJA, fu: S20 },
    { id: 'mndwi', n: 'Agua a la vista (MNDWI)', c: 'Agua a la vista', f: tres('MNDWI'), r: [-.8, .2], p: 'rio', u: 'MNDWI', lo: 'sin agua a la vista', hi: 'espejo de agua', g: 'S', q: 'Resalta ríos y embalses.', av: 'Las quebradas son más angostas que un punto de 20 m, por eso casi no se ven.', fu: S20 }] },
  { id: 'vegetacion', n: 'Vegetación', c: [
    { id: 'ndvi', n: 'Verdor (NDVI), 2017 a 2026', c: 'Verdor', f: porEpoca('NDVI'), r: [0, 1], p: 'verde', u: 'NDVI', lo: 'suelo o construcción', hi: 'vegetación densa', g: 'S', nor: 'NDVI', q: 'Cuánta hoja viva hay. Un bosque tupido da 0,8 o más; un potrero seco, 0,5; un techo o una vía, menos de 0,3.', av: 'Más verde no siempre es más bosque: también sube con rastrojo, frutales y cercas vivas.', fu: S20 },
    { id: 'ndvil', n: 'Verdor por año (NDVI), 1986 a 2026', c: 'Verdor', f: porAnio('NDVI'), r: [0, 1], p: 'verde', u: 'NDVI', lo: 'suelo o construcción', hi: 'vegetación densa', g: 'L', q: 'La misma medida con los satélites Landsat, un mapa por año. Entre 1992 y 1995 no hay mapas por falta de imágenes limpias.', av: 'Antes de 2013 hay pocas imágenes por año.', fu: L30 },
    { id: 'tndvi', n: 'Dónde se puso más verde en 40 años', c: 'Cambio del verdor', f: [{ k: 't', u: 't_NDVI', l: 'De 1986 a 2026' }], r: [-.08, .08], p: 'cambio', u: 'NDVI por década', lo: 'perdió verde', hi: 'ganó verde', g: 'L', sg: 1, d: 3, q: 'Rosado: perdió vegetación. Verde: ganó. Lo rosado se concentra en el casco urbano, las parcelaciones y las vías.', av: 'Más verde no siempre es más bosque: también sube con rastrojo, frutales y cercas vivas.', fu: L30 },
    { id: 'savi', n: 'Verdor corregido por el suelo (SAVI)', c: 'Verdor corregido', f: tres('SAVI'), r: [0, 1], p: 'verde', u: 'SAVI', lo: 'poca vegetación', hi: 'mucha', g: 'S', q: 'Como el NDVI, pero descuenta el color del suelo. Sirve en potreros ralos y cultivos nuevos.', fu: S20 },
    { id: 'evi', n: 'Verdor en bosque tupido (EVI2)', c: 'Verdor en bosque', f: tres('EVI2'), r: [0, 1], p: 'verde', u: 'EVI2', lo: 'poca vegetación', hi: 'mucha', g: 'S', q: 'Distingue un bosque denso de otro más denso, donde el NDVI ya no diferencia.', fu: S20 },
    { id: 'bsi', n: 'Suelo desnudo (BSI)', c: 'Suelo desnudo', f: tres('BSI'), r: [-.5, .4], p: 'suelo', u: 'BSI', lo: 'cubierto', hi: 'suelo desnudo', g: 'S', q: 'Resalta el suelo pelado, que es de donde la lluvia y el viento se llevan más tierra.', fu: S20 }] },
  { id: 'quemas', n: 'Quemas', c: [
    { id: 'quema', n: 'Marcas de quema o desmonte por año', c: 'Marca de quema o desmonte', f: Array.from({ length: 10 }, (_, i) => ({ k: String(2017 + i), l: 'Año ' + (2017 + i) })), ini: '2019', vec: 1, cl: 'ind', q: 'Sitios donde la vegetación cayó de golpe en un parche de media hectárea o más. El punto amarillo es un foco de calor visto por la NASA ese año.', av: 'Es un indicio por verificar en campo. También puede ser desmonte, corte o pasto muy seco.', fu: S20 + ', y focos FIRMS de la NASA' },
    { id: 'nbr', n: 'Índice de quema (NBR)', c: 'Índice de quema', f: tres('NBR'), r: [-.3, .9], p: 'quema', u: 'NBR', lo: 'quemado o pelado', hi: 'vegetación sana', g: 'S', cl: 'ind', q: 'Baja cuando la vegetación se quema, se tumba o se seca mucho.', av: 'Es un indicio por verificar en campo. Un valor bajo no prueba que hubo fuego.', fu: S20 }] },
  { id: 'clima', n: 'Clima y aridez', c: [
    { id: 'ai', n: 'Aridez: lluvia dividida por evaporación posible', c: 'Aridez', f: [{ k: 'a', u: 'c_AI', l: 'Promedio de 1981 a 2025' }], r: [.5, 3], p: 'ariz', u: 'veces', lo: 'más seco', hi: 'más húmedo', g: 'C', cl: 'cal', q: 'Por encima de 0,65 el clima es húmedo. Aquí todo pasa de ahí, pero el valle bajo del Aurra es el más ajustado.', av: AIRE, fu: 'IDEAM, NASA POWER y Jaramillo, 2006' },
    { id: 'etp', n: 'Evaporación posible del año (ETP)', c: 'Evaporación posible', f: [{ k: 'a', u: 'c_ETP', l: 'Promedio anual' }], r: [700, 1500], p: 'calor', u: 'mm/año', lo: '', hi: '', g: 'C', d: 0, cl: 'cal', q: 'El agua que el aire podría llevarse si siempre hubiera de dónde. No es la evapotranspiración real, que está en las capas de lluvia.', av: AIRE, fu: 'NASA POWER y Jaramillo, 2006' },
    { id: 'lst', n: 'Temperatura de la superficie', c: 'Temperatura de la superficie', f: [{ k: 'n', u: 'lst_n', l: 'Agosto a octubre, lo normal' }, { k: 's', u: 'lst_26', l: 'Agosto a octubre de 2026' }, { k: 'm', u: 'lst_med', l: 'Mediana de 2013 a 2026' }], ini: 's', r: [15, 45], p: 'calor', u: '°C', lo: '', hi: '', g: 'L', d: 1, q: 'Qué tan caliente está el suelo o la copa del árbol cerca de las 10 de la mañana.', av: 'No es la temperatura del aire.', fu: 'Landsat, banda térmica' }] },
  { id: 'foto', n: 'Foto', c: [
    { id: 'foto', n: 'Foto de satélite sin nubes', c: 'Foto de satélite', f: [['NORMAL', 'Agosto a octubre, lo normal'], ['SEQ26', 'Agosto a octubre de 2026, la sequía'], ['REC26', 'Noviembre y diciembre de 2026'], ['NINO24', 'El Niño, febrero a abril de 2024'], ['HUM22', 'La Niña, junio a noviembre de 2022'], ['1986', 'De 1986 a 1991'], ['2021', 'De 2021 a 2026']].map(([k, l]) => ({ k, u: 'foto_' + k, l, g: +k ? 'L' : 'S' })), ini: 'SEQ26', img: 1, q: 'Color natural. Cada foto junta varias fechas para quitar las nubes.', av: 'Lo oscuro son nubes que no se pudieron quitar.', fu: 'Sentinel-2, 20 m, y Landsat, 30 m' }] }
];
export const SAT = TEMAS.flatMap(t => t.c.map(c => Object.assign(c, { tema: t.id }))), satPorId = new Map(SAT.map(c => [c.id, c]));
/* Completa y valida lo que pide una página: {id, k: fecha, nor: frente a lo normal}. */
export function completa({ id, k, nor, o }) { const c = satPorId.get(id), i = c.f.findIndex(f => f.k === String(k ?? c.ini)), j = i < 0 ? c.f.length - 1 : i; return { id, k: c.f[j].k, i: j, nor: !!(nor && c.nor), o: o ?? (c.img ? 1 : c.vec ? .75 : .88) }; }
export const nombre = e => { const c = satPorId.get(e.id); return `${c.n.replace(/, \d{4} a \d{4}$/, '')}${e.nor ? ', frente a lo normal' : ''}`; };
export const fecha = e => satPorId.get(e.id).f[e.i].l;
export const CLASES = { med: ['med', 'Medido por satélite'], cal: ['cal', 'Calculado'], ind: ['ind', 'Indicio por verificar'], est: ['cal', 'Estimado'] };
export const clase = k => `<span class="clase ${CLASES[k || 'med'][0]}">${CLASES[k || 'med'][1]}</span>`;

/* Esquinas de cada marco en longitud y latitud. Vienen de las imágenes originales en UTM 18 Norte (EPSG:32618). */
export const MARCOS = {
  S: [[-75.806238, 6.523272], [-75.580493, 6.523582], [-75.580297, 6.35099], [-75.805966, 6.350688]],
  L: [[-75.806464, 6.523317], [-75.58072, 6.523627], [-75.580524, 6.351035], [-75.806192, 6.350733]],
  C: [[-75.806238, 6.523272], [-75.580493, 6.523582], [-75.580298, 6.351352], [-75.805966, 6.35105]]
};
export const marcoDe = e => { const c = satPorId.get(e.id); return c.f[e.i].g || c.g; };
const PX = { S: [0, 0, 1248, 954], L: [-1.25, -.25, 1248, 954], C: [0, 0, 1248, 952] };
/* Longitud y latitud a punto de la cuadrícula de 20 m (UTM 18 Norte). */
function punto(lon, lat) {
  const f = 1 / 298.257223563, n = f / (2 - f), A = 6378137 / (1 + n) * (1 + n * n / 4 + n ** 4 / 64), r = Math.PI / 180, q = 2 * Math.sqrt(n) / (1 + n), s = Math.sin(lat * r), t = Math.sinh(Math.atanh(s) - q * Math.atanh(q * s)), l = (lon + 75) * r;
  const x0 = Math.atan2(t, Math.cos(l)), y0 = Math.atanh(Math.sin(l) / Math.sqrt(1 + t * t)); let x = x0, y = y0; [n / 2 - 2 * n * n / 3, 13 * n * n / 48].forEach((c, j) => { const m = 2 * (j + 1); x += c * Math.sin(m * x0) * Math.cosh(m * y0); y += c * Math.cos(m * x0) * Math.sinh(m * y0); });
  return [(5e5 + .9996 * A * y - 410860) / 20, (721120 - .9996 * A * x) / 20];
}

const cache = new Map(), guarda = (k, f, n) => { if (cache.has(k)) { const v = cache.get(k); cache.delete(k); cache.set(k, v); return v; } const p = f().catch(e => { cache.delete(k); throw e; }); cache.set(k, p); const v = [...cache.keys()].filter(q => q[0] === k[0]); while (v.length > n) cache.delete(v.shift()); return p; };
const trae = async u => { const r = await fetch(u); if (!r.ok) throw Error('Falta ' + u); return r; };
const pix = u => guarda('p' + u, async () => { const b = await createImageBitmap(await (await trae(`satelite/img/${u}.webp`)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = Object.assign(document.createElement('canvas'), { width: b.width, height: b.height }), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); b.close(); return x.getImageData(0, 0, c.width, c.height); }, 6);
export const quemas = k => guarda('q' + k, async () => (await trae(`satelite/quemas/${k}.json`)).json(), 10);
const rampa = n => { const s = R[n].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), t = new Uint8ClampedArray(768); for (let i = 0; i < 256; i++) { const p = i / 255 * (s.length - 1), k = Math.min(s.length - 2, p | 0); for (let c = 0; c < 3; c++) t[i * 3 + c] = s[k][c] + (s[k + 1][c] - s[k][c]) * (p - k); } return t; };
/* Valores y colores de una capa en una fecha. */
const clave = e => `${e.id}/${e.k}/${+e.nor}`;
const calcula = e => guarda('c' + clave(e), async () => {
  const c = satPorId.get(e.id), f = c.f[e.i], [a, b, h] = await Promise.all([pix(f.u), e.nor ? pix(`n_${c.nor}_${f.s}`) : c.ica ? pix('ica_lo') : null, c.ica ? pix('ica_hi') : null]), T = rampa(e.nor ? 'dif' : c.p), im = new ImageData(a.width, a.height), v = new Float32Array(a.width * a.height), A = a.data, O = im.data, am = c.r[1] - c.r[0];
  for (let i = 0, p = 0; i < v.length; i++, p += 4) {
    if (!A[p + 3] || (b && !b.data[p + 3])) { v[i] = NaN; continue; } let g = A[p], w;
    if (e.nor) { w = (g - b.data[p]) / 255 * am; g = (w + .25) * 510; } else if (c.ica) { w = Math.max(0, Math.min(100, (g - b.data[p]) / Math.max(h.data[p] - b.data[p], 5) * 100)); g = w * 2.55; } else w = c.r[0] + g / 255 * am;
    g = Math.max(0, Math.min(255, Math.round(g))); v[i] = w; O[p] = T[g * 3]; O[p + 1] = T[g * 3 + 1]; O[p + 2] = T[g * 3 + 2]; O[p + 3] = 255;
  }
  return { v, w: a.width, h: a.height, im };
}, 2);
/* Deja lista la capa antes de mostrarla. */
export const prepara = e => { const c = satPorId.get(e.id); return c.vec ? quemas(e.k) : c.img ? Promise.resolve() : calcula(e); };
export const direccion = e => 'sj://satelite/' + clave(e);
export async function dibuja(ruta) {
  const [id, k, n] = ruta.split('/'), e = completa({ id, k, nor: +n }), c = satPorId.get(id); if (c.img) return (await trae(`satelite/img/${c.f[e.i].u}.webp`)).arrayBuffer();
  const { im, w, h } = await calcula(e), l = Object.assign(document.createElement('canvas'), { width: w, height: h }); l.getContext('2d').putImageData(im, 0, 0); return (await new Promise(r => l.toBlob(r))).arrayBuffer();
}
/* Valor en un sitio: null si no hay dato. */
export async function valor(e, lon, lat) {
  const c = satPorId.get(e.id); if (c.vec || c.img) return null; const { v, w, h } = await calcula(e), m = PX[marcoDe(e)], [x, y] = punto(lon, lat), i = Math.floor((x - m[0]) / m[2] * w), j = Math.floor((y - m[1]) / m[3] * h), q = i < 0 || j < 0 || i >= w || j >= h ? NaN : v[j * w + i]; return Number.isFinite(q) ? q : null;
}
export const texto = (e, v) => { const c = satPorId.get(e.id), d = c.d ?? 2; return v === null ? 'Sin dato' : e.nor ? `${signo(v, 2)} frente a lo normal` : `${c.sg ? signo(v, d) : nf(v, d)} ${c.u}`; };
export const lectura = p => p.foco ? `Foco de calor visto por la NASA el ${p.foco.split('-').reverse().join('/')}` : `${p.s ? 'Pérdida severa' : 'Pérdida moderada'} de vegetación, ${nf(p.h, 1)} ha, ${p.t}${p.f ? '. Tuvo un foco de calor de la NASA cerca' : ''}`;
export const QUEMA = { 'Pérdida moderada': '#ff7a1a', 'Pérdida severa': '#d4145a', 'Foco de calor de la NASA': '#ffd447' };
export function leyenda(e) {
  const c = satPorId.get(e.id); let h = `<b>${esc(nombre(e))}</b><small class="fe">${fecha(e)}</small>`;
  if (c.vec) h += Object.entries(QUEMA).map(([n, x], i) => `<p><span class="${i === 2 ? 'pt' : 'cu'}" style="background:${x}"></span>${n}</p>`).join('');
  else if (!c.img) { const r = e.nor ? [-.25, .25] : c.r, d = e.nor || r[1] - r[0] <= 4 ? 2 : 0, t = (x, y) => e.nor ? y : /^\d/.test(x) ? x : `${nf(r[x === c.lo ? 0 : 1], d)}${x ? ' ' + x : ''}`; h += `<div class="rampa" style="background:linear-gradient(90deg,${R[e.nor ? 'dif' : c.p]})"></div><p class="ex">${c.lo || e.nor ? `<span>${t(c.lo, 'más bajo')}</span><span>${t(c.hi, 'más alto')}</span>` : `<span>${nf(r[0], d)}</span><span>${nf(r[1], d)} ${c.u}</span>`}</p>`; }
  return h + (c.av ? `<small class="av">${c.av}</small>` : '');
}
