/* Geoportal a pantalla completa: vistas, capas, leyenda, búsqueda, consulta por punto, medir y perfil. */
import { $, $$, capa, OCULTA, nf, esc, llano, a9377, dist, area, cota, cajaDe, copia, descargas } from './nucleo.js';
import * as M from './mapa.js';
import { CAPAS, CLIMA, GRUPOS, porId } from './catalogo.js';
import { lineas } from './graficas.js';
export const VISTAS = [
  { id: 'territorio', n: 'Territorio', d: 'Relieve, veredas, vías y casco urbano', capas: ['vias', 'urbano'] },
  { id: 'lluvia', n: 'Lluvia', d: 'Lluvia media y las estaciones que la miden', capas: ['estaciones_lluvia'], clima: 'lluvia' },
  { id: 'etr', n: 'Evapotranspiración', d: 'El agua que vuelve al aire', capas: [], clima: 'etr' },
  { id: 'cuencas', n: 'Cuencas y caudal', d: 'Quebradas principales y estaciones de caudal', capas: ['cuencas', 'estaciones_caudal'], base: 'claro' },
  { id: 'drmi', n: 'DRMI y áreas de interés', d: 'Áreas protegidas, bosque seco, páramo y prioridades', capas: ['drmi', 'nucleo_bst', 'prioridades', 'paramo'], base: 'claro' },
  { id: 'priorizados', n: 'Acueductos priorizados', d: 'Las ocho veredas, su acueducto y su cuenca', capas: ['priorizadas', 'abastecedoras', 'captaciones'], base: 'claro' },
  { id: 'jornadas', n: 'Cronograma tentativo', d: 'Fecha propuesta para cada vereda', capas: ['jornadas'], base: 'claro' },
  { id: 'acueductos', n: 'Acueductos y DRMI', d: 'Bocatomas priorizadas y la cuenca que las alimenta', capas: ['drmi', 'abastecedoras', 'captaciones'], base: 'claro' },
  { id: 'concesiones', n: 'Concesiones', d: 'Quién tiene permiso para tomar agua', capas: ['concesiones'], base: 'claro' },
  { id: 'coberturas', n: 'Coberturas', d: 'Bosque, pasto, cultivo y construcción en 2019', capas: ['cobertura_2019'], base: 'claro' },
  { id: 'riesgo', n: 'Suelo y amenaza', d: 'Deslizamientos y fallas', capas: ['amenaza', 'fallas'], base: 'claro' },
  { id: 'satelite', n: 'Imagen de satélite', d: 'Cómo se ve el municipio desde el espacio', capas: [], base: 'satelite' },
  { id: 'sequia', n: 'Humedad y sequía', d: 'Cuánta agua perdieron las hojas en la sequía de 2026', capas: [], base: 'claro', sat: { id: 'ndii', k: '2026SON', nor: true } },
  { id: 'verdor', n: 'Vegetación desde satélite', d: 'Qué tan verde está cada sitio, de 2017 a 2026', capas: [], base: 'claro', sat: { id: 'ndvi', k: '2026SON' } },
  { id: 'quemas', n: 'Marcas de quema', d: 'Indicios por verificar en campo, de 2017 a 2026', capas: [], base: 'claro', sat: { id: 'quema', k: '2019' } },
  { id: 'aridez', n: 'Aridez', d: 'La lluvia comparada con la sed del aire', capas: [], base: 'claro', sat: { id: 'ai' } }
];
let recuerdo = null; const chico = () => innerWidth <= 900;
export const abrirVista = v => { recuerdo = { vista: v }; };
/* Lleva al mapa grande lo que se estaba viendo en una página. */
export const llevar = () => { const mp = M.mapa; if (mp) recuerdo = { vista: null, capas: [...M.activas].reverse(), clima: M.climaActual(), sat: M.satActual(), base: M.base, cam: { center: mp.getCenter(), zoom: mp.getZoom(), pitch: mp.getPitch(), bearing: mp.getBearing() } }; };
export const fila = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
export const props = p => Object.entries(p).filter(([k, v]) => !OCULTA.has(k) && v !== '' && v !== null && v !== 'null').map(([a, b]) => fila(esc(a), esc(typeof b === 'number' ? nf(b, b % 1 ? 2 : 0) : b))).join('');

export default async c => {
  c.innerHTML = `<h1 class="vh">Mapa de San Jerónimo</h1><div class="geo${chico() ? ' sin' : ''}"><div class="hueco"></div>
<div class="g-izq"><div class="busca"><input id="bq" type="search" placeholder="Buscar vereda, quebrada, cerro, sitio o capa" aria-label="Buscar en el mapa" autocomplete="off"><ul id="br" hidden></ul></div>
<section class="panel" aria-label="Contenido del mapa"><div class="pes" role="tablist"><button role="tab" data-t="vistas" aria-selected="true">Vistas</button><button role="tab" data-t="capas" aria-selected="false">Capas</button><button role="tab" data-t="leyenda" aria-selected="false">Leyenda</button><button class="cierra">${chico() ? 'Mostrar' : 'Ocultar'}</button></div><div class="pc" id="t-vistas"></div><div class="pc" id="t-capas" hidden></div><div class="pc" id="t-leyenda" hidden></div></section></div>
<aside class="g-der" hidden aria-live="polite"></aside>
<div class="g-herr"><div class="seg" role="group" aria-label="Fondo del mapa">${Object.entries(M.BASES).map(([k, n]) => `<button data-b="${k}">${n}</button>`).join('')}</div>
<div class="seg" role="group" aria-label="Herramientas"><button data-h="3d">3D</button><button data-h="medir">Medir</button><button data-h="perfil">Perfil</button><button data-h="foto" hidden>Guardar imagen</button></div>
<div class="seg" role="group" aria-label="Vista"><button data-h="mas" aria-label="Acercar">+</button><button data-h="menos" aria-label="Alejar">−</button><button data-h="norte">Norte</button><button data-h="todo">Todo</button></div></div>
<div class="g-sat" role="group" aria-label="Fecha de la capa satelital" hidden></div><div class="g-aviso" role="status" hidden></div><div class="g-perfil" hidden></div><div class="g-coord"><span></span></div></div>`;
  const geo = $('.geo', c), der = $('.g-der', c), aviso = $('.g-aviso', c);
  let vista = null, modo = null, pts = [];
  const dice = (t, s = 0) => { aviso.textContent = t || ''; aviso.hidden = !t; clearTimeout(dice.t); if (s) dice.t = setTimeout(() => aviso.hidden = true, s * 1000); };
  const ocultar = s => { geo.classList.toggle('sin', s); $('.cierra', c).textContent = s ? 'Mostrar' : 'Ocultar'; };
  const pes = (t, abre = true) => { $$('.pes [role=tab]', c).forEach(b => b.setAttribute('aria-selected', b.dataset.t === t)); $$('.pc', c).forEach(p => p.hidden = p.id !== 't-' + t); if (abre) { ocultar(false); if (chico()) der.hidden = true; } };
  $$('.pes [role=tab]', c).forEach(b => b.onclick = () => pes(b.dataset.t)); $('.cierra', c).onclick = () => { const s = !geo.classList.contains('sin'); ocultar(s); if (!s && chico()) der.hidden = true; };
  $('#t-vistas', c).innerHTML = `<div class="vis">${VISTAS.map(v => `<button data-v="${v.id}"><b>${v.n}</b><span>${v.d}</span></button>`).join('')}</div>`;
  $('#t-capas', c).innerHTML = `<details open><summary>Límites y nombres</summary><label class="sw"><input type="checkbox" data-lim="veredas"><span>Veredas<small>Límites y nombres de las 32 veredas</small></span></label><label class="sw"><input type="checkbox" data-lim="municipios"><span>Municipios vecinos</span></label><label class="sw"><input type="checkbox" data-lim="rios"><span>Ríos y quebradas</span></label><label class="sw"><input type="checkbox" data-lim="toponimos"><span>Cerros, altos y sitios<small>Nombres de cerros, filos, sectores, escuelas y parajes. Aparecen más al acercar el mapa</small><small class="fu">Fuente: Geodatabase de Corantioquia.</small></span></label></details>
<details><summary>Lluvia, evapotranspiración y temperatura</summary><label class="sw"><input type="radio" name="cl" value=""><span>Ninguno</span></label>${['lluvia', 'etr', 'excedente', 'temperatura', 'incertidumbre'].map(k => `<label class="sw"><input type="radio" name="cl" value="${k}"><span>${CLIMA[k].l}<small>${CLIMA[k].t}</small></span></label>`).join('')}</details>
<details id="c-sat"><summary>Análisis satelital<i></i></summary><p class="nota">Cargando la lista.</p></details>
${GRUPOS.map(g => `<details><summary>${esc(g)}<i></i></summary>${CAPAS.filter(l => l.g === g).map(l => `<label class="sw"><input type="checkbox" data-c="${l.id}"><span>${esc(l.n)}<small>${esc(l.u)}</small><small class="fu">Fuente: ${esc(l.f)}.</small></span></label>`).join('')}</details>`).join('')}`;
  const mp = await M.montar($('.hueco', c), { rueda: true }); if (!mp || !c.isConnected) return;
  descargas().then(d => { if (d) $('[data-h=foto]', c).hidden = false; });
  /* El análisis satelital se carga la primera vez que se usa. */
  let S = null, finSat = null; const cajaSat = $('#c-sat', c);
  const abreSat = async () => {
    if (S) return;
    try { S = await M.satelital(); } catch { $('.nota', cajaSat).textContent = 'No se pudo cargar. Revise la conexión y vuelva a abrir esta lista.'; return; }
    if (!c.isConnected) return; const n = $('.nota', cajaSat);
    if (n) n.outerHTML = `<label class="sw"><input type="radio" name="sa" value=""><span>Ninguna</span></label>${S.TEMAS.map(t => `<h4>${t.n}</h4>${t.c.map(l => `<label class="sw"><input type="radio" name="sa" value="${l.id}"><span>${esc(l.n)}<small>${esc(l.q)}</small>${l.av ? `<small>${esc(l.av)}</small>` : ''}<small class="fu">Fuente: ${esc(l.fu)}.</small></span></label>`).join('')}`).join('')}`;
    pinta();
  };
  const barraSat = async () => { if (finSat || !M.satActual()) return; finSat = () => {}; const { control } = await import('./control-satelite.js'); if (!c.isConnected) return; finSat = control($('.g-sat', c), { cierra: () => { vista = null; M.ponerSat(null); } }); };
  cajaSat.ontoggle = () => cajaSat.open && abreSat();
  const pinta = () => {
    if (!c.isConnected) return; barraSat(); if (M.satActual() && !S) abreSat(); $$('[name=sa]', c).forEach(i => i.checked = i.value === (M.satActual()?.id || ''));
    $$('[data-v]', c).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === vista)); $$('[data-lim]', c).forEach(i => i.checked = M.limites[i.dataset.lim]); $$('[data-c]', c).forEach(i => i.checked = M.activas.includes(i.dataset.c)); $$('[name=cl]', c).forEach(i => i.checked = i.value === (M.climaActual() || ''));
    $$('#t-capas details', c).forEach(d => { const n = $$('[data-c]:checked', d).length, i = $('i', d); if (i) i.textContent = n || (d === cajaSat && M.satActual() ? 1 : ''); }); $$('[data-b]', c).forEach(b => b.setAttribute('aria-pressed', b.dataset.b === M.base)); $('[data-h="3d"]', c).setAttribute('aria-pressed', mp.getPitch() > 5);
    const k = M.climaActual(); let h = '';
    if (k) { const v = CLIMA[k]; h += `<div class="le"><b>${v.l} (${v.u})</b><div class="rampa" style="background:linear-gradient(90deg,${v.p.join()})"></div><p class="ex"><span>${nf(v.r[0])}</span><span>${nf(v.r[1])}</span></p><button class="q" data-qclima>Quitar</button></div>`; }
    const sa = M.satActual(); if (sa && S) h += `<div class="le">${S.leyenda(S.completa(sa))}<label class="op">Opacidad<input type="range" min="0.05" max="1" step="0.05" value="${sa.o ?? 1}" data-osat></label><button class="q" data-qsat>Quitar</button></div>`;
    h += M.activas.map(id => { const l = porId.get(id), s = x => `<span class="${l.t === 'pun' ? 'pt' : l.t === 'lin' ? 'l' : 'cu'}" style="background:${x}"></span>`; return `<div class="le"><b>${esc(l.n)}</b>${typeof l.c === 'string' ? `<p>${s(l.c)}${esc(l.f)}</p>` : Object.entries(l.c).map(([n, x]) => `<p>${s(x)}${esc(l.eti?.[n] || n)}</p>`).join('')}<label class="op">Opacidad<input type="range" min="0.05" max="1" step="0.05" value="${M.opDef(l)}" data-o="${id}"></label><button class="q" data-q="${id}">Quitar</button></div>`; }).join('');
    h += '<div class="le"><b>Límites</b><p><span class="l" style="background:#10332b;height:4px"></span>Municipio de San Jerónimo</p><p><span class="l" style="background:#24443a;height:2px"></span>Veredas</p><p><span class="pt" style="background:#7a4a12"></span>Cerro, alto, cuchilla o filo</p><p><span class="pt" style="background:#4a5450"></span>Sector, paraje o sitio</p><p><span class="pt" style="background:#5a3f86"></span>Escuela o inspección</p><p class="nota">Son de referencia y no certifican un deslinde.</p></div>';
    if (!$('#t-leyenda', c).contains(document.activeElement) || document.activeElement.type !== 'range') $('#t-leyenda', c).innerHTML = h;
    recuerdo = { vista, capas: [...M.activas].reverse(), clima: k, sat: sa, base: M.base, cam: { center: mp.getCenter(), zoom: mp.getZoom(), pitch: mp.getPitch(), bearing: mp.getBearing() } };
  };
  const fuera = M.alCambiar(pinta), margen = () => chico() ? { top: 70, bottom: 190, left: 14, right: 14 } : { top: 74, bottom: M.satActual() ? 170 : 40, left: 384, right: 40 };
  const ponVista = async v => { vista = v.id; await M.escena({ capas: v.capas, clima: v.clima, base: v.base, sat: v.sat }); vista = v.id; pinta(); };
  c.addEventListener('click', async v => {
    const t = v.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.v) { der.hidden = true; await ponVista(VISTAS.find(x => x.id === d.v)); if (chico()) ocultar(true); }
    if (d.b) M.ponerBase(d.b); if (d.q) { vista = null; M.activar(d.q, false); } if ('qclima' in d) M.ponerClima(null); if ('qsat' in d) { vista = null; M.ponerSat(null); } if (d.h) herr(d.h); if ('x' in d) { der.hidden = true; M.marcar([]); }
    if (d.cop) { try { await copia(d.cop); t.textContent = 'Copiadas'; } catch { t.textContent = 'No se pudo copiar'; } }
  });
  c.addEventListener('change', v => { const t = v.target; if (t.dataset.c) { vista = null; M.activar(t.dataset.c, t.checked); } if (t.name === 'cl') { vista = null; M.ponerClima(t.value || null); } if (t.name === 'sa') { vista = null; M.ponerSat(t.value ? { id: t.value } : null); if (t.value && M.base !== 'claro') M.ponerBase('claro'); } if (t.dataset.lim) M.verLimites(t.dataset.lim, t.checked); });
  c.addEventListener('input', v => { if (v.target.dataset.o) M.opacidad(v.target.dataset.o, +v.target.value); if ('osat' in v.target.dataset) M.opacidadSat(+v.target.value); });

  const clic = async v => {
    const ll = [v.lngLat.lng, v.lngLat.lat]; if (modo) { pts.push(ll); return traza(); }
    const E = M.identificar(v.point), [z, k, lu, st] = await Promise.all([cota(...ll), M.valorClima(...ll), M.lugar(...ll), M.leerSat(v.point, v.lngLat).catch(() => null)]), [x, y] = a9377(...ll); if (!c.isConnected) return;
    const pt = { type: 'Point', coordinates: ll }; M.marcar(E.length && porId.get(E[0].id).t !== 'pol' ? [E[0].g] : [pt]); der.hidden = false; der.scrollTop = 0; if (chico()) ocultar(true);
    der.innerHTML = `<button class="cz" data-x>Cerrar</button><h2>En este punto</h2>${st && !st.c.img ? `<details open><summary>${esc(st.n)}</summary><dl class="tb">${fila('Fecha', esc(st.f))}${st.c.vec ? '' : fila(esc(st.c.c), esc(st.t[0]))}</dl>${st.c.vec ? (st.t.length ? st.t.map(t => `<p>${esc(t)}.</p>`).join('') : '<p>Aquí no hay marca en esta fecha.</p>') : ''}<p class="nota">${st.c.av ? esc(st.c.av) + ' ' : ''}Fuente: ${esc(st.c.fu)}.</p></details>` : ''}<dl class="tb">${lu.municipio ? fila('Municipio', esc(lu.municipio)) : ''}${lu.vereda ? fila('Vereda', esc(lu.vereda)) : ''}${fila('Altura del terreno', z ? nf(z) + ' m s. n. m.' : '—')}${k ? fila('Lluvia media', k.lluvia === null ? '—' : `${nf(k.lluvia)} ± ${nf(k.incertidumbre)} mm/año`) + fila('Evapotranspiración', nf(k.etr) + ' mm/año') + fila('Agua que escurre', nf(k.excedente) + ' mm/año') + fila('Temperatura media', nf(k.temperatura, 1) + ' °C') : ''}${fila('Origen Nacional', `E ${nf(x)}<br>N ${nf(y)}`)}${fila('Latitud y longitud', `${ll[1].toFixed(5)}<br>${ll[0].toFixed(5)}`)}</dl><button class="q lk" data-cop="${ll[1].toFixed(6)}, ${ll[0].toFixed(6)}" style="min-height:44px;text-decoration:underline">Copiar coordenadas</button>
${E.length ? E.map((f, j) => { const l = porId.get(f.id); return `<details ${j < 2 ? 'open' : ''}><summary>${esc(l.n)}</summary><dl class="tb">${props(f.p)}</dl><p class="nota">Fuente: ${esc(l.f)}.</p></details>`; }).join('') : st && !st.c.img ? '' : `<p class="nota">${M.activas.length ? 'Ninguna capa encendida pasa por aquí.' : 'Encienda una capa para saber qué hay en cada punto.'}</p>`}`;
  };
  mp.on('click', clic);
  const traza = async () => {
    const f = g => ({ type: 'Feature', properties: {}, geometry: g }), F = pts.map(p => f({ type: 'Point', coordinates: p })); if (pts.length > 1) F.push(f({ type: 'LineString', coordinates: pts })); if (modo === 'medir' && pts.length > 2) F.push(f({ type: 'Polygon', coordinates: [[...pts, pts[0]]] })); M.dibujar(F);
    const L = pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);
    if (modo === 'medir') return dice(pts.length < 2 ? 'Siga marcando puntos.' : `Distancia: ${L < 1000 ? nf(L) + ' m' : nf(L / 1000, 2) + ' km'}${pts.length > 2 ? `. Área: ${nf(area(pts) / 1e4, 1)} hectáreas` : ''}`);
    if (pts.length < 2) return dice('Marque el otro extremo.'); const N = 160, P = [];
    for (let i = 0; i <= N; i++) { let d = L * i / N, j = 1; while (j < pts.length - 1 && d > dist(pts[j - 1], pts[j])) { d -= dist(pts[j - 1], pts[j]); j++; } const a = pts[j - 1], b = pts[j], t = Math.min(1, d / (dist(a, b) || 1)), z = await cota(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (z) P.push([L * i / N / 1000, z]); }
    if (P.length < 2) return dice('Esa línea queda fuera del relieve disponible.', 4); const z = P.map(p => p[1]), b = $('.g-perfil', c); b.hidden = false; if (chico()) ocultar(true);
    b.innerHTML = `<p><b>Perfil del terreno</b> ${nf(L / 1000, 2)} km, de ${nf(z[0])} a ${nf(z.at(-1))} m. Desnivel: ${nf(Math.max(...z) - Math.min(...z))} m.</p><div class="g"></div>`; lineas($('.g', b), [{ n: 'm s. n. m.', c: 'monte', p: P, area: 1 }], { h: 170, ty: 'Altura (m s. n. m.)', tx: 'Distancia (km)', fx: v => nf(v, 1), dec: 0, y0: Math.min(...z) - 20 }); dice('Marque más puntos para alargar el perfil.', 4);
  };
  const herr = async h => {
    if (h === 'medir' || h === 'perfil') { modo = modo === h ? null : h; pts = []; der.hidden = true; M.marcar([]); M.dibujar([]); $('.g-perfil', c).hidden = true; if (chico()) ocultar(true); ['medir', 'perfil'].forEach(k => $(`[data-h=${k}]`, c).setAttribute('aria-pressed', k === modo)); mp.getCanvas().style.cursor = modo ? 'crosshair' : ''; dice(modo === 'medir' ? 'Toque el mapa para marcar puntos. Con tres o más también se mide el área.' : modo ? 'Toque dos o más puntos para ver el perfil del terreno.' : ''); }
    const du = M.calma ? 0 : 900;
    if (h === '3d') mp.easeTo({ pitch: mp.getPitch() > 5 ? 0 : 60, duration: du }); if (h === 'mas') mp.zoomIn(); if (h === 'menos') mp.zoomOut(); if (h === 'norte') mp.easeTo({ bearing: 0, duration: du }); if (h === 'todo') M.verTodo({ padding: margen(), pitch: mp.getPitch() });
    if (h === 'foto') { mp.once('render', async () => { try { const k = mp.getCanvas(), o = document.createElement('canvas'), x = o.getContext('2d'); o.width = k.width; o.height = k.height + 64; x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.drawImage(k, 0, 0); x.fillStyle = '#0f2a24'; x.font = '600 22px Archivo, sans-serif'; x.fillText('Geoportal hidroclimático de San Jerónimo, diciembre de 2026', 20, k.height + 40); const b = await new Promise(r => o.toBlob(r)); await (await descargas()).save({ filename: 'mapa-san-jeronimo.png', data: b }); } catch { dice('No se guardó la imagen.', 4); } }); mp.triggerRepaint(); }
  };
  const tecla = v => { if (v.key === 'Escape') { if (modo) herr(modo); else { der.hidden = true; M.marcar([]); } } }; addEventListener('keydown', tecla);
  let tz; const mv = v => { const { lng, lat } = v.lngLat, [x, y] = a9377(lng, lat), s = $('.g-coord span', c); if (!s) return; s.textContent = `E ${nf(x)}  N ${nf(y)}`; clearTimeout(tz); tz = setTimeout(async () => { const z = await cota(lng, lat); if (z && s.isConnected) s.textContent = `E ${nf(x)}  N ${nf(y)}  ${nf(z)} m s. n. m.`; }, 120); };
  mp.on('mousemove', mv); mp.on('moveend', pinta);

  const bq = $('#bq', c), br = $('#br', c), [ver, rio, cap, pri, top] = (await Promise.all(['veredas', 'rios_nombres', 'captaciones', 'priorizadas', 'toponimos'].map(capa))).map(g => g.features); let R = [];
  const ir = g => { M.marcar([g]); const [w, s, e, n] = cajaDe(g); M.encuadrar([[w, s], [e, n]], { padding: chico() ? 60 : { top: 90, bottom: 60, left: 400, right: 60 }, maxZoom: 14.6 }); if (chico()) ocultar(true); };
  bq.onfocus = abreSat; bq.oninput = () => {
    const t = llano(bq.value.trim()); if (t.length < 2) { br.hidden = true; return; } const co = bq.value.match(/^\s*(-?\d+[.,]\d+)\s*[;, ]\s*(-?\d+[.,]\d+)\s*$/);
    const rs = new Map(); rio.filter(f => llano(f.properties.n).includes(t)).forEach(f => { const q = rs.get(f.properties.n) || []; q.push(f.geometry.coordinates); rs.set(f.properties.n, q); });
    R = [...(co ? [{ n: 'Ir a la coordenada', s: bq.value, f: () => { let [a, b] = [co[1], co[2]].map(v => +v.replace(',', '.')); if (a < 0) [a, b] = [b, a]; ir({ type: 'Point', coordinates: [b, a] }); } }] : []),
      ...ver.filter(f => llano(f.properties.Vereda).includes(t)).map(f => ({ n: f.properties.Vereda, s: 'Vereda', f: () => ir(f.geometry) })), ...pri.filter(f => llano(f.properties.Vereda + ' ' + f.properties.Acueducto).includes(t)).map(f => ({ n: f.properties.Acueducto, s: 'Acueducto priorizado de ' + f.properties.Vereda, f: () => { vista = null; M.activar('priorizadas'); ir(f.geometry); } })), ...cap.filter(f => llano(f.properties.Acueducto).includes(t)).map(f => ({ n: f.properties.Acueducto, s: 'Bocatoma en ' + f.properties.Fuente, f: () => { M.activar('captaciones'); ir(f.geometry); } })),
      ...[...rs].slice(0, 8).map(([n, l]) => ({ n, s: 'Quebrada o río', f: () => ir({ type: 'MultiLineString', coordinates: l }) })), ...top.filter(f => llano(f.properties.n).includes(t)).slice(0, 8).map(f => ({ n: f.properties.n, s: f.properties.t + (f.properties.v ? ' en la vereda ' + f.properties.v : f.properties.f && f.properties.o !== 2 ? ', fuera del municipio' : ''), f: () => { M.verLimites('toponimos', true); ir(f.geometry); } })), ...CAPAS.filter(l => llano(l.n + ' ' + l.g).includes(t)).slice(0, 6).map(l => ({ n: l.n, s: 'Capa del mapa', f: () => { vista = null; M.activar(l.id); pes('leyenda'); } })), ...(S ? S.SAT.filter(l => llano(l.n + ' ' + l.q).includes(t)).slice(0, 5).map(l => ({ n: l.n, s: 'Capa del análisis satelital', f: () => { vista = null; M.ponerSat({ id: l.id }); pes('leyenda'); } })) : [])].slice(0, 16);
    br.hidden = false; br.innerHTML = R.length ? R.map((r, i) => `<li><button data-r="${i}"><b>${esc(r.n)}</b><small>${esc(r.s)}</small></button></li>`).join('') : '<li class="vac">No hay resultados. Pruebe con otro nombre.</li>';
  };
  const usa = i => { R[i]?.f(); br.hidden = true; bq.value = ''; bq.blur(); }; br.onclick = v => { const b = v.target.closest('[data-r]'); if (b) usa(+b.dataset.r); }; bq.onkeydown = v => { if (v.key === 'Enter' && !br.hidden) usa(0); if (v.key === 'Escape') { br.hidden = true; v.stopPropagation(); } };

  const r = recuerdo; if (r?.capas) { await M.escena({ capas: r.capas, clima: r.clima, base: r.base, sat: r.sat }); vista = r.vista; mp.jumpTo(r.cam); } else { await ponVista(VISTAS.find(v => v.id === r?.vista) || VISTAS[0]); M.verTodo({ padding: margen(), duration: 0 }); }
  pinta();
  return () => { fuera(); finSat?.(); mp.off('click', clic); mp.off('mousemove', mv); mp.off('moveend', pinta); removeEventListener('keydown', tecla); clearTimeout(tz); mp.getCanvas().style.cursor = ''; M.dibujar([]); M.marcar([]); };
};
