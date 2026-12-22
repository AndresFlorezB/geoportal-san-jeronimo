/* Gráficas en SVG con lectura al pasar el cursor o tocar. Una sola escala por gráfica. */
import { nf, esc } from './nucleo.js';
let globo;
export function pista(html, x, y) {
  globo ??= document.body.appendChild(Object.assign(document.createElement('div'), { className: 'pista', role: 'status' }));
  if (html === null) { globo.hidden = true; return; }
  globo.innerHTML = html; globo.hidden = false;
  const b = globo.getBoundingClientRect(); globo.style.left = Math.max(8, Math.min(innerWidth - b.width - 10, x + 14)) + 'px'; globo.style.top = Math.max(8, y - b.height - 12) + 'px';
}
export function pasos(a, b, n = 5) {
  const r = (b - a) || 1, p = 10 ** Math.floor(Math.log10(r / n)), m = r / n / p, s = (m >= 7.5 ? 10 : m >= 3.5 ? 5 : m >= 1.5 ? 2 : 1) * p, o = [];
  for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9 * s; v += s) o.push(+v.toFixed(10)); return o;
}
const dig = v => nf(v, Number.isInteger(v) ? 0 : Number.isInteger(+(v * 10).toFixed(6)) ? 1 : 2);
const T = (x, y, t, c = 'eje', a = 'start') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}">${esc(t)}</text>`;
function lienzo(el, h, dibuja, nombre) {
  el.classList.add('gf');
  const pinta = () => { const w = Math.max(270, el.clientWidth); el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" height="${h}" width="100%" role="img" aria-label="${esc(nombre)}"></svg>`; dibuja(el.firstChild, w, h); };
  pinta(); let w0 = el.clientWidth; const o = new ResizeObserver(() => { if (!el.isConnected) return o.disconnect(); if (Math.abs(el.clientWidth - w0) > 4) { w0 = el.clientWidth; pinta(); } }); o.observe(el);
}
/* Columnas. v: valores (positivos o negativos); color(i) devuelve una variable CSS; lo/hi: rango opcional. */
export function columnas(el, etq, v, { h = 240, dec = 0, unidad = '', color = () => 'agua', refs = [], titulo = '', lo, hi, lee, alClic, sel, nombre, marca } = {}) {
  const estado = { sel }; const dib = () => lienzo(el, h, (s, w) => {
    const m = { l: 50, r: 4, t: 26, b: 26 }, todos = [...v, ...(hi || []), ...refs.map(r => r.v)].filter(Number.isFinite), M = Math.max(0, ...todos) * 1.08, N = Math.min(0, ...v.filter(Number.isFinite), ...(lo || [])) * 1.08;
    const y = q => m.t + (M - q) / (M - N || 1) * (h - m.t - m.b), a = (w - m.l - m.r) / v.length;
    let g = T(0, 13, titulo); pasos(N, M, 4).forEach(q => g += `<line class="${q === 0 ? 'cero' : 'cuad'}" x1="${m.l}" x2="${w - m.r}" y1="${y(q)}" y2="${y(q)}"/>` + T(m.l - 7, y(q) + 4, dig(q), 'eje', 'end'));
    const salto = Math.ceil(v.length / ((w - m.l) / (String(etq[0]).length > 3 ? 44 : 32)));
    v.forEach((q, i) => {
      const x = m.l + i * a, b = Math.min(24, Math.max(2, a - Math.max(1.5, a * .24))), x0 = x + (a - b) / 2, r = Math.min(4, b / 2);
      if (Number.isFinite(q)) { const y0 = y(0), y1 = y(q), al = Math.max(1, Math.abs(y1 - y0)), k = Math.min(r, al);
        g += `<path class="col" data-i="${i}" style="fill:var(--${estado.sel === i ? 'nar' : color(i)})" d="${q >= 0 ? `M${x0} ${y0}V${y0 - al + k}q0 ${-k} ${k} ${-k}h${b - 2 * k}q${k} 0 ${k} ${k}V${y0}Z` : `M${x0} ${y0}V${y0 + al - k}q0 ${k} ${k} ${k}h${b - 2 * k}q${k} 0 ${k} ${-k}V${y0}Z`}"/>`; }
      if (lo && Number.isFinite(lo[i])) g += `<line class="big" x1="${x + a / 2}" x2="${x + a / 2}" y1="${y(lo[i])}" y2="${y(hi[i])}"/>`;
      if (marca ? marca(i, w) : i % salto === 0) g += T(x + a / 2, h - 7, etq[i], 'eje', 'middle');
    });
    refs.forEach(r => g += `<line class="ref" x1="${m.l}" x2="${w - m.r}" y1="${y(r.v)}" y2="${y(r.v)}"/>` + T(w - m.r, y(r.v) - 6, r.n, 'rot', 'end'));
    s.innerHTML = g; const cual = r => { const b = s.getBoundingClientRect(), i = Math.floor(((r.clientX - b.left) / b.width * w - m.l) / a); return i < 0 || i >= v.length ? -1 : i; };
    s.onpointermove = r => { const i = cual(r); if (i < 0) return s.onpointerleave(); s.querySelectorAll('.col').forEach(c => c.classList.toggle('on', +c.dataset.i === i)); pista(lee ? lee(i) : `<b>${nf(v[i], dec)}${unidad}</b><br>${esc(etq[i])}`, r.clientX, r.clientY); };
    s.onpointerleave = () => { s.querySelectorAll('.on').forEach(c => c.classList.remove('on')); pista(null); };
    if (alClic) { s.style.cursor = 'pointer'; s.onclick = r => { const i = cual(r); if (i >= 0) alClic(i); }; }
  }, nombre || titulo); dib();
  return { elige: i => { estado.sel = i; dib(); } };
}
/* Líneas. series: [{n, c, p: [[x, y|null]…], area, pt (radio de los puntos), une (salta los vacíos), solo (sin línea), dash, banda: [[bajo, alto]…]}] */
export function lineas(el, series, { h = 270, tx = '', ty = '', fx = v => nf(v), dec = 2, unidad = '', log = false, marcas = [], lee, xt, y0 = 0, y1, nombre } = {}) {
  lienzo(el, h, (s, w) => {
    const m = { l: 50, r: 12, t: 26, b: tx ? 42 : 26 }, P = series.flatMap(q => q.p).filter(p => Number.isFinite(p[1])), xs = series[0].p.map(p => p[0]), X0 = xs[0], X1 = xs.at(-1), vs = P.map(p => p[1]);
    const hi = y1 ?? Math.max(...vs) * (log ? 1.25 : 1.06), lo = log ? Math.min(...vs) * .8 : Math.min(y0, ...vs), f = log ? Math.log10 : v => v, x = v => m.l + (v - X0) / (X1 - X0) * (w - m.l - m.r), y = v => m.t + (f(hi) - f(v)) / (f(hi) - f(lo)) * (h - m.t - m.b);
    let g = T(0, 13, ty); (log ? [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100].filter(v => v >= lo && v <= hi) : pasos(lo, hi, 4)).forEach(v => g += `<line class="${v === 0 ? 'cero' : 'cuad'}" x1="${m.l}" x2="${w - m.r}" y1="${y(v)}" y2="${y(v)}"/>` + T(m.l - 7, y(v) + 4, dig(v), 'eje', 'end'));
    (xt || pasos(X0, X1, w < 480 ? 4 : 8)).forEach(v => g += T(x(v), h - m.b + 17, fx(v), 'eje', 'middle')); if (tx) g += T(w - m.r, h - 5, tx, 'eje', 'end');
    series.forEach(q => { let d = '', v = 0; if (q.banda) g += `<path style="fill:var(--${q.c});opacity:.2" d="M${q.p.map((p, i) => x(p[0]) + ' ' + y(q.banda[i][1])).join('L')}L${q.p.map((p, i) => x(p[0]) + ' ' + y(q.banda[i][0])).reverse().join('L')}Z"/>`; q.p.forEach(p => { if (!Number.isFinite(p[1])) { if (!q.une) v = 0; return; } d += (v ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1); v = 1; }); if (q.area) g += `<path style="fill:var(--${q.c});opacity:.12" d="${d}L${x(X1)} ${y(lo)}L${x(X0)} ${y(lo)}Z"/>`; if (!q.solo) g += `<path class="tr" style="stroke:var(--${q.c})${q.dash ? ';stroke-dasharray:' + q.dash : ''}" d="${d}"/>`; if (q.pt) q.p.forEach(p => { if (Number.isFinite(p[1])) g += `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="${q.pt}" style="fill:var(--${q.c})"/>`; }); });
    marcas.forEach(k => g += `<circle cx="${x(k.x)}" cy="${y(k.y)}" r="5" style="fill:var(--${k.c || 'nar2'});stroke:var(--papel);stroke-width:2"/>` + T(x(k.x) + (k.izq ? -9 : 9), y(k.y) - 9, k.n, 'rot', k.izq ? 'end' : 'start'));
    s.innerHTML = g + '<line class="guia" hidden/>'; const gu = s.lastChild;
    s.onpointermove = r => { const b = s.getBoundingClientRect(), v = X0 + ((r.clientX - b.left) / b.width * w - m.l) / (w - m.l - m.r) * (X1 - X0); if (v < X0 || v > X1) return s.onpointerleave(); let i = 0; xs.forEach((q, j) => { if (Math.abs(q - v) < Math.abs(xs[i] - v)) i = j; }); gu.removeAttribute('hidden'); for (const [k, z] of Object.entries({ x1: x(xs[i]), x2: x(xs[i]), y1: m.t, y2: h - m.b })) gu.setAttribute(k, z);
      pista(lee ? lee(i) : `${esc(fx(xs[i]))}<br>` + series.map(q => `<b>${nf(q.p[i]?.[1], dec)}${unidad}</b> ${esc(q.n || '')}`).join('<br>'), r.clientX, r.clientY); };
    s.onpointerleave = () => { gu.setAttribute('hidden', ''); pista(null); };
  }, nombre || ty);
}
/* Barras horizontales: [{n, v, v2?, t?, c?, d?}] */
export function barras(el, filas, { unidad = '', dec = 0, max, c = 'agua', c2 = 'agua2', marca } = {}) {
  const M = max ?? Math.max(...filas.flatMap(f => [f.v, f.v2 ?? 0]), 1e-9), an = v => `width:${Math.max(.3, v / M * 100)}%`;
  el.innerHTML = `<div class="barras">${filas.map((f, i) => `<div class="bf" data-i="${i}"><span class="bn">${esc(f.n)}</span><span class="bx${f.v2 != null ? ' doble' : ''}">${f.v2 != null ? `<i style="${an(f.v2)};background:var(--${c2})"></i>` : ''}<i style="${an(f.v)};background:var(--${f.c || c})"></i>${marca ? `<em style="left:${marca / M * 100}%"></em>` : ''}</span><b>${f.t ?? nf(f.v, dec) + unidad}</b></div>`).join('')}</div>`;
  el.onpointermove = r => { const b = r.target.closest('.bf'); if (!b) return pista(null); const f = filas[+b.dataset.i]; pista(f.d || `<b>${nf(f.v, dec)}${unidad}</b><br>${esc(f.n)}`, r.clientX, r.clientY); }; el.onpointerleave = () => pista(null);
}
/* Mapa de calor de años por estación. */
export function calor(el, filas, cols, { valor, color, lee, izq = 170, alto = 19 } = {}) {
  el.innerHTML = `<div class="scroll"><canvas class="calor"></canvas></div>`; const k = el.querySelector('canvas');
  const pinta = () => {
    const W = Math.max(760, el.clientWidth), H = filas.length * alto + 26, q = devicePixelRatio || 1; k.width = W * q; k.height = H * q; k.style.width = W + 'px'; k.style.height = H + 'px'; const x = k.getContext('2d'); x.scale(q, q);
    const cs = getComputedStyle(el), a = (W - izq) / cols.length; x.font = '500 13px Archivo, sans-serif'; x.textBaseline = 'middle';
    cols.forEach((c, j) => { if (c % 5 === 0) { const fin = j === cols.length - 1; x.fillStyle = cs.getPropertyValue('color'); x.textAlign = fin ? 'right' : 'center'; x.fillText(c, fin ? W - 2 : izq + (j + .5) * a, 10); } });
    filas.forEach((f, i) => { x.textAlign = 'left'; x.fillStyle = cs.color; x.fillText(f.n.length > 24 ? f.n.slice(0, 23) + '…' : f.n, 0, 22 + (i + .5) * alto); cols.forEach((c, j) => { x.fillStyle = color(valor(f, j)); x.fillRect(izq + j * a, 22 + i * alto + 1, a - 1.5, alto - 2); }); });
    k.onpointermove = r => { const b = k.getBoundingClientRect(), i = Math.floor((r.clientY - b.top - 22) / alto), j = Math.floor((r.clientX - b.left - izq) / a); if (i < 0 || j < 0 || i >= filas.length || j >= cols.length) return pista(null); pista(lee(filas[i], j), r.clientX, r.clientY); }; k.onpointerleave = () => pista(null);
  }; pinta(); let w0 = el.clientWidth; const o = new ResizeObserver(() => { if (!el.isConnected) return o.disconnect(); if (Math.abs(el.clientWidth - w0) > 4) { w0 = el.clientWidth; pinta(); } }); o.observe(el);
}
