import type { ReactNode } from 'react';
import { useDatos } from '../datos/almacen';
import type { TipoActividad } from '../dominio/tipos';

const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const Icono = {
  hoy: <svg width="22" height="22" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  embudo: <svg width="22" height="22" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><rect x="3" y="4" width="5" height="16" rx="1.5" /><rect x="10" y="4" width="5" height="11" rx="1.5" /><rect x="17" y="4" width="4" height="7" rx="1.5" /></svg>,
  contactos: <svg width="22" height="22" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><circle cx="9" cy="8" r="4" /><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 0 0 0-6M22 21c0-3-2-5-5-5" /></svg>,
  reportes: <svg width="22" height="22" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><path d="M4 20V11M10 20V5M16 20v-6M21 20H3" /></svg>,
  mas: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>,
  check: <svg width="14" height="14" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><path d="M5 12l4 4 10-10" /></svg>,
  checkGrueso: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>,
  atras: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>,
  llamar: <svg width="18" height="18" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>,
  whatsapp: <svg width="18" height="18" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z" /></svg>,
  correo: <svg width="18" height="18" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>,
  reiniciar: <svg width="20" height="20" viewBox="0 0 24 24" {...trazo} aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></svg>,
};

export const TIPOS: Record<TipoActividad, { nombre: string; sigla: string; fondo: string; color: string; ayuda: string }> = {
  nota: { nombre: 'Nota', sigla: 'NO', fondo: '#f4f4f5', color: '#3f3f46', ayuda: 'Escribe algo que el equipo deba saber…' },
  llamada: { nombre: 'Llamada', sigla: 'LL', fondo: '#dbeafe', color: '#1d4ed8', ayuda: '¿Qué hablaron en la llamada?' },
  whatsapp: { nombre: 'WhatsApp', sigla: 'WA', fondo: '#dcfce7', color: '#15803d', ayuda: 'Resumen del chat…' },
  correo: { nombre: 'Correo', sigla: 'CO', fondo: '#ede9fe', color: '#6d28d9', ayuda: 'Asunto y lo importante del correo…' },
  reunion: { nombre: 'Reunión', sigla: 'RE', fondo: '#fef3c7', color: '#92400e', ayuda: '¿Qué se acordó en la reunión?' },
  etapa: { nombre: 'Cambio de etapa', sigla: '→', fondo: '#eef2ff', color: '#4338ca', ayuda: '' },
};

export function Sigla({ tipo }: { tipo: TipoActividad }) {
  const t = TIPOS[tipo];
  return <span className="sigla" style={{ background: t.fondo, color: t.color }} aria-label={t.nombre}>{t.sigla}</span>;
}

export function Avatar({ id, grande }: { id: string; grande?: boolean }) {
  const { datos } = useDatos();
  const p = datos.personas.find((x) => x.id === id);
  if (!p) return null;
  return (
    <span className="avatar" title={p.nombre} style={{ background: p.color, ...(grande ? { width: 32, height: 32 } : {}) }}>
      <span aria-hidden="true">{p.iniciales}</span>
      <span className="solo-lector">{p.nombre}</span>
    </span>
  );
}

export function iniciales(nombre: string): string {
  return nombre.replace(/^Dra?\.\s*/, '').split(' ').slice(0, 2).map((x) => x[0]).join('').toUpperCase();
}

export function Dato({ etiqueta, children, pie, color }: { etiqueta: string; children: ReactNode; pie?: ReactNode; color?: string }) {
  return (
    <div className="dato">
      <div className="etq">{etiqueta}</div>
      <div className="num" style={{ color }}>{children}</div>
      {pie && <div className="pie">{pie}</div>}
    </div>
  );
}

/** Número de WhatsApp en formato wa.me (solo dígitos). */
export const wa = (tel: string) => 'https://wa.me/' + tel.replace(/\D/g, '');
