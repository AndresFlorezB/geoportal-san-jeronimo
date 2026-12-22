/* Control de fecha de las capas satelitales: barra, avance automático y comparación con lo normal. */
import { $, esc } from './nucleo.js';
import * as M from './mapa.js';
import * as S from './satelite.js';
/* alMover(e): aviso cuando la persona cambia la fecha o la comparación. */
export function control(el, { alMover, cierra } = {}) {
  let anda = null, espera, visto = '';
  const act = () => { const e = M.satActual(); return e && S.satPorId.has(e.id) ? S.completa(e) : null; };
  const para = () => { if (!anda) return; anda = null; rotula(); };
  const pon = async (i, nor) => { const e = act(); if (!e) return; const c = S.satPorId.get(e.id), n = { id: e.id, k: c.f[Math.max(0, Math.min(c.f.length - 1, i))].k, nor: nor ?? e.nor, o: M.satActual().o }; alMover?.(n); await M.ponerSat(n); };
  const rotula = () => { const b = $('[data-anda]', el); if (b) { b.textContent = anda ? 'Pausar' : 'Reproducir'; b.setAttribute('aria-pressed', !!anda); } };
  const anima = async () => { const yo = anda = {}; rotula(); while (anda === yo && el.isConnected) { const e = act(); if (!e || M.satEstado() === 'falla') break; await pon((e.i + 1) % S.satPorId.get(e.id).f.length); await new Promise(r => setTimeout(r, 1100)); } if (anda === yo) para(); };
  const pinta = () => {
    const e = act(); el.hidden = !e; if (!e) { visto = ''; return para(); } const c = S.satPorId.get(e.id);
    if (visto !== e.id) {
      visto = e.id; if (anda) anda = null;
      el.innerHTML = `<div class="st-c"><b>${esc(c.n)}</b>${S.clase(c.cl)}${cierra ? '<button class="q" data-fin>Quitar</button>' : ''}</div><div class="st-r"><p class="st-f" aria-live="polite"></p>${c.f.length > 1 ? `<button data-paso="-1" aria-label="Fecha anterior">‹</button><input type="range" min="0" max="${c.f.length - 1}" step="1" aria-label="Fecha del mapa"><button data-paso="1" aria-label="Fecha siguiente">›</button><button data-anda>Reproducir</button>` : ''}</div><div class="st-p">${c.nor ? '<label class="sw"><input type="checkbox" data-nor><span>Solo la diferencia con lo normal<span class="lar"> (2017 a 2025)</span></span></label>' : ''}${c.av ? `<p class="nota">${c.av}</p>` : ''}</div>`;
    }
    const r = $('[type=range]', el), s = M.satEstado(); $('.st-f', el).textContent = S.fecha(e) + (s === 'carga' ? ' (cargando)' : s === 'falla' ? '. No cargó. Revise la conexión y pruebe otra fecha.' : ''); if (r) { if (document.activeElement !== r || !espera) r.value = e.i; r.setAttribute('aria-valuetext', S.fecha(e)); } const n = $('[data-nor]', el); if (n) n.checked = e.nor;
  };
  el.onclick = v => { const b = v.target.closest('button'); if (!b) return; if (b.dataset.paso) { para(); const e = act(); pon(e.i + +b.dataset.paso); } if ('anda' in b.dataset) anda ? para() : anima(); if ('fin' in b.dataset) { para(); cierra(); } };
  el.oninput = v => { if (v.target.type !== 'range') return; para(); const e = act(), i = +v.target.value; $('.st-f', el).textContent = S.fecha({ ...e, i }); clearTimeout(espera); espera = setTimeout(() => { espera = 0; pon(i); }, 130); };
  el.onchange = v => { if ('nor' in v.target.dataset) { para(); pon(act().i, v.target.checked); } };
  const fuera = M.alCambiar(pinta); pinta(); return () => { anda = null; clearTimeout(espera); fuera(); };
}
