/* Utilidades y datos del geoportal. */
import { fines, largo, corto } from './fechas.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const nf = (v, d = 0) => v === null || v === undefined || v === '' || !Number.isFinite(+v) ? '—' : Number(v).toLocaleString('es-CO', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: true });
export const signo = (v, d = 0) => (v > 0 ? '+' : '') + nf(v, d);
export const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const llano = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const suma = a => a.reduce((s, v) => s + (v || 0), 0);

const cache = new Map();
const trae = f => { if (!cache.has(f)) cache.set(f, fetch(f).then(r => { if (!r.ok) throw Error('No se pudo cargar ' + f); return r.json(); }).catch(e => { cache.delete(f); throw e; })); return cache.get(f); };
export const datos = f => trae(`datos/${f}.json`);
export const capa = f => f === 'priorizadas' ? conFechas() : trae(`capas/${f}.json`);
/* Las veredas priorizadas toman su fecha del cronograma. */
const TURNO = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo']; let pri = null;
const conFechas = () => pri ??= Promise.all([trae('capas/priorizadas.json'), datos('cronograma')]).then(([g, c]) => ({ ...g, features: g.features.map(f => { const p = f.properties, i = fines(c).findIndex(w => w.dias.some(d => d.id === p.id)), j = c.jornadas.find(d => d.id === p.id); return { ...f, properties: { ...p, 'Jornada tentativa': largo(j.fecha), 'Fin de semana': TURNO[i] + ' fin de semana', R1: p.Vereda + '\n' + p.Acueducto, R2: p.Vereda + '\n' + corto(j.fecha) } }; }) })).catch(e => { pri = null; throw e; });
/* Propiedades que no se muestran al consultar un punto. */
export const OCULTA = new Set(['id', 'q', 'R0', 'R1', 'R2']);

/* Coordenadas MAGNA-SIRGAS Origen Nacional (EPSG:9377), serie de Krüger. */
export function a9377(lon, lat) {
  const f = 1 / 298.257222101, a = 6378137, n = f / (2 - f), A = a / (1 + n) * (1 + n * n / 4 + n ** 4 / 64), k0 = .9992;
  const al = [n / 2 - 2 * n * n / 3 + 5 * n ** 3 / 16, 13 * n * n / 48 - 3 * n ** 3 / 5, 61 * n ** 3 / 240], q = 2 * Math.sqrt(n) / (1 + n), R = Math.PI / 180;
  const xy = (la, lo) => {
    const s = Math.sin(la * R), t = Math.sinh(Math.atanh(s) - q * Math.atanh(q * s)), l = (lo + 73) * R, x0 = Math.atan2(t, Math.cos(l)), y0 = Math.atanh(Math.sin(l) / Math.sqrt(1 + t * t));
    let x = x0, y = y0; al.forEach((c, j) => { const m = 2 * (j + 1); x += c * Math.sin(m * x0) * Math.cosh(m * y0); y += c * Math.cos(m * x0) * Math.sinh(m * y0); });
    return [k0 * A * y, k0 * A * x];
  };
  const [x, y] = xy(lat, lon); return [5e6 + x, 2e6 + y - xy(4, -73)[1]];
}
/* Altura del terreno: lee la tesela de elevación z12. */
const teselas = new Map();
function tesela(x, y) {
  const k = x + '/' + y;
  if (!teselas.has(k)) teselas.set(k, (async () => {
    const r = await fetch(`relieve/12/${k}.webp`); if (!r.ok) return null;
    const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }).getContext('2d', { willReadFrequently: true }); c.drawImage(b, 0, 0); return c.getImageData(0, 0, 512, 512).data;
  })().catch(() => null));
  return teselas.get(k);
}
export async function cota(lon, lat) {
  const N = 4096, u = (lon + 180) / 360 * N, s = Math.sin(lat * Math.PI / 180), v = (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * N;
  const d = await tesela(Math.floor(u), Math.floor(v)); if (!d) return null;
  const k = (Math.floor((v % 1) * 512) * 512 + Math.floor((u % 1) * 512)) * 4, z = d[k] * 256 + d[k + 1] + d[k + 2] / 256 - 32768; return z > 1 ? z : null;
}
export function dist(a, b) {
  const R = 6371008, r = Math.PI / 180, x = Math.sin((b[1] - a[1]) * r / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin((b[0] - a[0]) * r / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export function area(p) {
  const r = Math.PI / 180; let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += (b[0] - a[0]) * r * (2 + Math.sin(a[1] * r) + Math.sin(b[1] * r)); }
  return Math.abs(s * 6371008 ** 2 / 2);
}
export const cajaDe = g => { const b = [180, 90, -180, -90], f = a => typeof a[0] === 'number' ? (b[0] = Math.min(b[0], a[0]), b[1] = Math.min(b[1], a[1]), b[2] = Math.max(b[2], a[0]), b[3] = Math.max(b[3], a[1])) : a.forEach(f); f(g.coordinates); return b; };

/* Descargar o copiar. */
const baja = { async save({ filename, data }) { const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'text/csv;charset=utf-8' })), a = Object.assign(document.createElement('a'), { href: u, download: filename }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 3e4); } };
export const descargas = async () => baja;
const tareas = new Map(); let nT = 0;
const celda = v => typeof v === 'number' ? String(v).replace('.', ',') : /[;"\n]/.test(v ?? '') ? '"' + String(v).replace(/"/g, '""') + '"' : v ?? '';
/* filas: función que devuelve [[encabezados], [fila], …] */
export function acciones(nombre, filas, texto = 'Descargar tabla (CSV)') {
  const k = 't' + ++nT; tareas.set(k, { nombre, filas });
  return `<div class="acc" data-acc="${k}"><button class="bt" data-baja hidden>${texto}</button><button class="bt" data-copia>Copiar para Excel</button><output aria-live="polite"></output></div>`;
}
export async function activaDescargas(r) { if (await descargas()) $$('[data-baja]', r).forEach(b => b.hidden = false); }
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-baja],[data-copia]'); if (!b) return; const c = b.closest('[data-acc]'), t = tareas.get(c?.dataset.acc), o = $('output', c); if (!t) return;
  const f = await t.filas();
  try {
    if ('baja' in b.dataset) { const d = await descargas(); await d.save({ filename: t.nombre + '.csv', data: '\ufeff' + f.map(x => x.map(celda).join(';')).join('\r\n') }); o.textContent = 'Listo.'; }
    else { await copia(f.map(x => x.map(v => typeof v === 'number' ? String(v).replace('.', ',') : String(v ?? '').replace(/[\t\n]/g, ' ')).join('\t')).join('\n')); o.textContent = 'Copiada. Péguela en una hoja de Excel.'; }
  } catch { o.textContent = 'baja' in b.dataset ? 'No se guardó el archivo.' : 'El navegador no permitió copiar.'; }
});
export async function copia(t) {
  try { await navigator.clipboard.writeText(t); return; } catch { /* plan B abajo */ }
  const a = Object.assign(document.createElement('textarea'), { value: t }); a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) throw Error('copia');
}

/* Tabla ordenable. cols: [{n, k, d (decimales), t (texto html), num}] */
export function tabla(el, cols, filas, { orden = null, alto = false, clase, alElegir } = {}) {
  let o = orden ? { ...orden } : null; const val = (f, c) => c.v ? c.v(f) : f[c.k];
  const pinta = () => {
    const F = o ? [...filas].sort((a, b) => { const x = val(a, cols[o.i]), y = val(b, cols[o.i]); return (x == null) - (y == null) || (typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es')) * (o.d ? -1 : 1); }) : filas;
    el.innerHTML = `<div class="tw${alto ? ' alto' : ''}" tabindex="0" role="region" aria-label="Tabla"><table><thead><tr>${cols.map((c, i) => `<th scope="col" class="${c.num ? 'n' : ''}" ${o?.i === i ? `aria-sort="${o.d ? 'descending' : 'ascending'}"` : ''}><button data-o="${i}">${c.n}</button></th>`).join('')}</tr></thead><tbody>${F.map(f => `<tr class="${clase?.(f) || ''}" ${alElegir ? `data-f="${filas.indexOf(f)}"` : ''}>${cols.map((c, i) => { const h = c.t ? c.t(f) : c.num ? nf(val(f, c), c.d || 0) : esc(val(f, c)); return i ? `<td class="${c.num ? 'n' : c.amp ? 'amp' : ''}">${h}</td>` : `<th scope="row">${h}</th>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    $$('[data-o]', el).forEach(b => b.onclick = () => { const i = +b.dataset.o; o = { i, d: o?.i === i ? !o.d : !!cols[i].num }; pinta(); $(`[data-o="${i}"]`, el).focus(); });
    if (alElegir) $$('[data-f]', el).forEach(r => { r.style.cursor = 'pointer'; r.onclick = () => alElegir(filas[+r.dataset.f]); });
  }; pinta();
  return { pinta, filas: () => [cols.map(c => c.n.replace(/<[^>]+>/g, ' ')), ...filas.map(f => cols.map(c => { const v = val(f, c); return typeof v === 'number' ? +v.toFixed(3) : v; }))] };
}
