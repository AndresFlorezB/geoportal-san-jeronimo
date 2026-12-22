/* Fechas en español, a partir de textos AAAA-MM-DD. */
const D = f => new Date(f + 'T00:00Z'), M = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], S = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const mayus = s => s[0].toUpperCase() + s.slice(1);
export const dia = f => D(f) / 864e5;
export const num = f => D(f).getUTCDate();
export const mesl = f => mayus(M[D(f).getUTCMonth()]);
export const mes = f => M[D(f).getUTCMonth()].slice(0, 3);
export const semana = f => mayus(S[D(f).getUTCDay()]);
export const largo = (f, conDia = 1) => `${conDia ? S[D(f).getUTCDay()] + ' ' : ''}${num(f)} de ${M[D(f).getUTCMonth()]}`;
export const corto = f => `${S[D(f).getUTCDay()].slice(0, 3)} ${num(f)} ${mes(f)}`;
export const rango = (a, b) => a === b ? largo(a, 0) : a.slice(0, 7) === b.slice(0, 7) ? `${num(a)} ${dia(b) - dia(a) === 1 ? 'y' : 'a'} ${largo(b, 0)}` : `${largo(a, 0)} a ${largo(b, 0)}`;
export const numero = n => ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'][n] ?? n;
export const orden = c => [...c.jornadas].sort((a, b) => a.fecha.localeCompare(b.fecha));
/* Junta las jornadas que caen en la misma semana, de lunes a domingo. */
export function fines(c) { const r = []; for (const j of orden(c)) { const s = Math.floor((dia(j.fecha) + 3) / 7), u = r.at(-1); if (u?.s === s) u.dias.push(j); else r.push({ s, dias: [j] }); } return r; }
