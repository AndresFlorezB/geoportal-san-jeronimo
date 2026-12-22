/* Piezas que comparten las páginas: título, mapa incrustado con leyenda y lectura, tarjetas de cifras. */
import { $, nf, esc, OCULTA } from './nucleo.js';
import * as M from './mapa.js';
import { CLIMA, porId } from './catalogo.js';
import { pista } from './graficas.js';
export const titulo = (h, p) => `<header class="tit env"><h1>${h}</h1>${[].concat(p).map(t => `<p>${t}</p>`).join('')}</header>`;
export const cifras = (l, k = '') => `<div class="cifras ${k}">${l.map(([v, u, t]) => `<div><b>${v}${u ? `<small>${u}</small>` : ''}</b><span>${t}</span></div>`).join('')}</div>`;
export const hueco = (k = 'solo', extra = '') => `<div class="mi-m ${k}"><div class="hueco"></div>${extra}<div class="mleg" hidden></div><div class="mbot"><a class="bt prim" href="#mapa">Pantalla completa</a></div></div>`;
export const CLASE = { med: '<span class="clase med">Medido</span>', rec: '<span class="clase rec">Reconstruido</span>', cal: '<span class="clase cal">Calculado</span>' };
/* Monta el mapa compartido. Devuelve { fin, mp, pon } y nunca detiene la página si el mapa falla. */
export function ponMapa(el, op = {}, { alClic, leer, ver = {} } = {}) {
  let vivo = true, fuera = null, mp = null, hov = null; const leg = $('.mleg', el);
  const leyenda = () => { const h = M.leyenda({ esc, nf }), ab = innerWidth > 700 || $('details', leg)?.open; leg.innerHTML = h && `<details${ab ? ' open' : ''}><summary>Leyenda</summary>${h}</details>`; leg.hidden = !h; };
  const texto = async v => {
    if (leer) { const t = leer(v, M.identificar(v.point)); if (t) return t; }
    const k = M.climaActual(), st = M.satActual(), F = M.identificar(v.point).filter(f => porId.get(f.id).t !== 'pol' || !(k || st));
    if (F.length) { const f = F[0], l = porId.get(f.id), p = Object.entries(f.p).filter(([a, b]) => !OCULTA.has(a) && b !== '' && b !== 'null'), n = l.eti?.[f.p.id] || p.find(([a]) => a === l.r)?.[1] || p[0]?.[1]; return `<b>${esc(n)}</b><br>${esc(l.n)}<br><small>${p.filter(([, b]) => b !== n).slice(0, 4).map(([a, b]) => `${esc(a)}: ${esc(typeof b === 'number' ? nf(b, b % 1 ? 1 : 0) : b)}`).join('<br>')}</small>`; }
    const lu = await M.lugar(v.lngLat.lng, v.lngLat.lat), c = k && await M.valorClima(v.lngLat.lng, v.lngLat.lat);
    const s = st && await M.leerSat(v.point, v.lngLat); if (s?.t.length) return `<b>${s.t.map(esc).join('<br>')}</b><br>${esc(s.c.c)}, ${esc(s.f)}${lu.vereda ? '<br>Vereda ' + esc(lu.vereda) : ''}`;
    if (c && c[k] !== null) return `<b>${nf(c[k], CLIMA[k].d || 0)} ${CLIMA[k].u}</b><br>${esc(CLIMA[k].l)}${lu.vereda ? '<br>Vereda ' + esc(lu.vereda) : ''}`;
    return lu.vereda ? `<b>${esc(lu.vereda)}</b><br>Vereda` : lu.municipio ? `<b>${esc(lu.municipio)}</b>` : null;
  };
  const mover = async v => { const t = hov = {}; const h = await texto(v).catch(() => null); if (!vivo || t !== hov) return; pista(h, v.originalEvent.clientX, v.originalEvent.clientY); }, sale = () => { hov = null; pista(null); };
  const clic = v => { mover(v); alClic?.(v, M.identificar(v.point)); };
  const listo = (async () => {
    mp = await M.montar($('.hueco', el)); if (!mp || !vivo) return; fuera = M.alCambiar(leyenda); leyenda(); M.verTodo({ duration: 0, padding: 26, ...ver }); mp.on('mousemove', mover); mp.on('mouseout', sale); mp.on('click', clic); await M.escena(op); if (vivo) leyenda();
  })().catch(e => console.error(e));
  return { listo, pon: async o => { await listo; if (vivo && mp) await M.escena(o); }, get mp() { return vivo ? mp : null; }, fin() { vivo = false; hov = null; pista(null); fuera?.(); mp?.off('mousemove', mover); mp?.off('mouseout', sale); mp?.off('click', clic); } };
}
export const ESTADO = { 'Vigente': 'vig', 'Vencida': 'ven', 'Sin fecha': '' };
