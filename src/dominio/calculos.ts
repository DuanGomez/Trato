import { ETAPAS, GANADO, type Etapa, type Negocio, type Tarea } from './tipos';

export const DIAS_PARA_ESTANCARSE = 10;
const DIA = 86_400_000;

/** Fecha local en ISO (YYYY-MM-DD), sin pasar por UTC. */
export function isoDia(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

/** Interpreta "YYYY-MM-DD" o "YYYY-MM-DDTHH:mm" como hora local. */
export function aFecha(iso: string): Date {
  const [f, h] = iso.split('T');
  const [a, m, d] = f!.split('-').map(Number);
  const [hh, mm] = (h ?? '00:00').split(':').map(Number);
  return new Date(a!, m! - 1, d!, hh ?? 0, mm ?? 0);
}

export function diasEntre(desde: string, hasta: Date): number {
  const a = aFecha(desde.slice(0, 10));
  const b = aFecha(isoDia(hasta));
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / DIA));
}

export const abierto = (n: Negocio) => !n.perdido && n.etapa < GANADO;

export function diasQuieto(n: Negocio, hoy: Date): number {
  return diasEntre(n.ultimoMovimiento, hoy);
}

export function estancado(n: Negocio, hoy: Date): boolean {
  return abierto(n) && diasQuieto(n, hoy) >= DIAS_PARA_ESTANCARSE;
}

export const probabilidad = (e: Etapa) => ETAPAS[e].probabilidad;

/** Suma de lo abierto, ponderada por la probabilidad de cada etapa. */
export function pronostico(negocios: Negocio[]): number {
  return negocios.filter(abierto).reduce((s, n) => s + n.valor * probabilidad(n.etapa), 0);
}

export function totalAbierto(negocios: Negocio[]): number {
  return negocios.filter(abierto).reduce((s, n) => s + n.valor, 0);
}

export function mismoMes(iso: string, ref: Date): boolean {
  const d = aFecha(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}

export function ganadoEnMes(negocios: Negocio[], ref: Date): number {
  return negocios
    .filter((n) => n.etapa === GANADO && !n.perdido && n.ganadoEn && mismoMes(n.ganadoEn, ref))
    .reduce((s, n) => s + n.valor, 0);
}

/** Ganado por mes en los últimos `meses` meses, del más viejo al actual. */
export function ganadoPorMes(negocios: Negocio[], hoy: Date, meses = 6): { mes: string; valor: number }[] {
  const fmt = new Intl.DateTimeFormat('es-CO', { month: 'short' });
  return Array.from({ length: meses }, (_, i) => {
    const ref = new Date(hoy.getFullYear(), hoy.getMonth() - (meses - 1 - i), 1);
    return { mes: fmt.format(ref).replace('.', ''), valor: ganadoEnMes(negocios, ref) };
  });
}

/**
 * Porcentaje de negocios que llegó al menos a cada etapa, contando los perdidos en la etapa
 * en la que se cayeron. Sirve para ver dónde se pierde el embudo.
 */
export function conversion(negocios: Negocio[]): number[] {
  const total = negocios.length || 1;
  return ETAPAS.map((_, i) => Math.round((negocios.filter((n) => n.etapa >= i).length / total) * 100));
}

/** Tareas para la lista de hoy: las de hoy y las vencidas que siguen sin hacer. */
export function tareasDeHoy(tareas: Tarea[], hoy: Date): Tarea[] {
  const dia = isoDia(hoy);
  return tareas
    .filter((t) => t.cuando.slice(0, 10) === dia || (t.cuando.slice(0, 10) < dia && !t.hecha))
    .sort((a, b) => a.cuando.localeCompare(b.cuando));
}

export function vencida(t: Tarea, hoy: Date): boolean {
  return !t.hecha && t.cuando.slice(0, 10) < isoDia(hoy);
}

/** $18.000.000 → "$18 M"; $7.500.000 → "$7,5 M"; $850.000 → "$850 mil". */
export function millones(pesos: number): string {
  if (pesos === 0) return '$0';
  if (Math.abs(pesos) < 1_000_000) return '$' + Math.round(pesos / 1000).toLocaleString('es-CO') + ' mil';
  return '$' + (pesos / 1_000_000).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + ' M';
}

export function pesos(n: number): string {
  return '$' + Math.round(n).toLocaleString('es-CO');
}

export function fechaCorta(iso: string): string {
  return aFecha(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace('.', '');
}

export function hora(iso: string): string {
  if (!iso.includes('T')) return '';
  const d = aFecha(iso);
  if (d.getHours() === 12 && d.getMinutes() === 0) return '12:00 m.';
  return d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
}

/** "Hoy", "Ayer", "Hace 3 días" o la fecha corta. */
export function hace(iso: string, hoy: Date): string {
  const d = diasEntre(iso, hoy);
  if (d === 0) return 'Hoy';
  if (d === 1) return 'Ayer';
  if (d < 7) return `Hace ${d} días`;
  return fechaCorta(iso);
}
