/** Etapas del embudo, en orden. "Ganado" es la última; un negocio perdido sale del embudo. */
export const ETAPAS = [
  { nombre: 'Nuevo', color: '#71717a', probabilidad: 0.1 },
  { nombre: 'Contactado', color: '#2563eb', probabilidad: 0.25 },
  { nombre: 'Propuesta', color: '#7c3aed', probabilidad: 0.5 },
  { nombre: 'Negociación', color: '#d97706', probabilidad: 0.75 },
  { nombre: 'Ganado', color: '#16a34a', probabilidad: 1 },
] as const;

export type Etapa = 0 | 1 | 2 | 3 | 4;
export const GANADO: Etapa = 4;

export type TipoActividad = 'nota' | 'llamada' | 'whatsapp' | 'correo' | 'reunion' | 'etapa';

export interface Persona {
  id: string;
  nombre: string;
  iniciales: string;
  color: string;
}

export interface Contacto {
  id: string;
  nombre: string;
  cargo: string;
  empresa: string;
  ciudad: string;
  telefono: string;
  correo: string;
}

export interface Negocio {
  id: string;
  titulo: string;
  empresa: string;
  contactoId: string | null;
  /** Valor en pesos colombianos. */
  valor: number;
  etapa: Etapa;
  responsable: string;
  origen: string;
  /** Fechas en ISO (YYYY-MM-DD o con hora). */
  creado: string;
  ultimoMovimiento: string;
  cierreEsperado: string;
  ganadoEn: string | null;
  perdido: boolean;
}

export interface Actividad {
  id: string;
  negocioId: string;
  tipo: TipoActividad;
  titulo: string;
  texto: string;
  fecha: string;
  autor: string;
}

export interface Tarea {
  id: string;
  negocioId: string;
  tipo: Exclude<TipoActividad, 'nota' | 'etapa'>;
  titulo: string;
  /** Fecha y hora en ISO local (YYYY-MM-DDTHH:mm). */
  cuando: string;
  hecha: boolean;
}

export interface Datos {
  version: 1;
  /** Día en que se generaron los datos de ejemplo. */
  generado: string;
  yo: string;
  metaMes: number;
  personas: Persona[];
  contactos: Contacto[];
  negocios: Negocio[];
  actividades: Actividad[];
  tareas: Tarea[];
}
