import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { isoDia } from '../dominio/calculos';
import { ETAPAS, GANADO, type Actividad, type Contacto, type Datos, type Etapa, type Negocio, type Tarea } from '../dominio/tipos';
import { semilla } from './semilla';

const CLAVE = 'trato:datos:v1';

export type Accion =
  | { tipo: 'moverEtapa'; id: string; etapa: Etapa; autor: string }
  | { tipo: 'perdido'; id: string; perdido: boolean; motivo: string; autor: string }
  | { tipo: 'negocio'; negocio: Negocio; contacto?: Contacto }
  | { tipo: 'actividad'; actividad: Actividad; tarea?: Tarea }
  | { tipo: 'tarea'; id: string; hecha: boolean }
  | { tipo: 'reiniciar' };

const ahora = () => {
  const d = new Date();
  return `${isoDia(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const nuevoId = (prefijo: string) => prefijo + Math.random().toString(36).slice(2, 9);

export function reducir(d: Datos, a: Accion): Datos {
  switch (a.tipo) {
    case 'moverEtapa': {
      const n = d.negocios.find((x) => x.id === a.id);
      if (!n || n.etapa === a.etapa) return d;
      const ganado = a.etapa === GANADO;
      const registro: Actividad = {
        id: nuevoId('a'), negocioId: n.id, tipo: 'etapa', autor: a.autor, fecha: ahora(),
        titulo: ganado ? '¡Negocio ganado!' : `Pasó a ${ETAPAS[a.etapa].nombre}`,
        texto: `Antes estaba en ${ETAPAS[n.etapa].nombre}.`,
      };
      return {
        ...d,
        negocios: d.negocios.map((x) =>
          x.id === a.id
            ? { ...x, etapa: a.etapa, ultimoMovimiento: isoDia(new Date()), ganadoEn: ganado ? isoDia(new Date()) : null, perdido: false }
            : x,
        ),
        actividades: [registro, ...d.actividades],
      };
    }
    case 'perdido': {
      const registro: Actividad = {
        id: nuevoId('a'), negocioId: a.id, tipo: 'etapa', autor: a.autor, fecha: ahora(),
        titulo: a.perdido ? 'Marcado como perdido' : 'Reabierto', texto: a.motivo,
      };
      return {
        ...d,
        negocios: d.negocios.map((x) => (x.id === a.id ? { ...x, perdido: a.perdido, ultimoMovimiento: isoDia(new Date()) } : x)),
        actividades: [registro, ...d.actividades],
      };
    }
    case 'negocio': {
      const existe = d.negocios.some((n) => n.id === a.negocio.id);
      return {
        ...d,
        contactos: a.contacto ? [...d.contactos, a.contacto] : d.contactos,
        negocios: existe ? d.negocios.map((n) => (n.id === a.negocio.id ? a.negocio : n)) : [a.negocio, ...d.negocios],
        actividades: existe
          ? d.actividades
          : [{ id: nuevoId('a'), negocioId: a.negocio.id, tipo: 'nota', autor: a.negocio.responsable, fecha: ahora(), titulo: 'Negocio creado', texto: `Origen: ${a.negocio.origen || 'sin especificar'}.` }, ...d.actividades],
      };
    }
    case 'actividad':
      return {
        ...d,
        actividades: [a.actividad, ...d.actividades],
        tareas: a.tarea ? [...d.tareas, a.tarea] : d.tareas,
        negocios: d.negocios.map((n) => (n.id === a.actividad.negocioId ? { ...n, ultimoMovimiento: a.actividad.fecha.slice(0, 10) } : n)),
      };
    case 'tarea':
      return { ...d, tareas: d.tareas.map((t) => (t.id === a.id ? { ...t, hecha: a.hecha } : t)) };
    case 'reiniciar':
      return semilla();
  }
}

/** Lee lo guardado. Si los datos de ejemplo son de otro día y nadie los tocó, se regeneran. */
export function cargar(): Datos {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) {
      const d = JSON.parse(guardado) as Datos & { tocado?: boolean };
      if (d.version === 1 && (d.tocado || d.generado === isoDia(new Date()))) return d;
    }
  } catch {
    /* almacenamiento no disponible o dañado: se arranca con los datos de ejemplo */
  }
  return semilla();
}

interface Almacen {
  datos: Datos;
  hacer: (a: Accion) => void;
  nuevoId: typeof nuevoId;
  ahora: typeof ahora;
}

const Contexto = createContext<Almacen | null>(null);

export function ProveedorDatos({ children }: { children: ReactNode }) {
  const [datos, hacer] = useReducer((d: Datos, a: Accion) => {
    const r = reducir(d, a);
    return a.tipo === 'reiniciar' ? r : ({ ...r, tocado: true } as Datos);
  }, undefined, cargar);
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(datos));
    } catch {
      /* sin almacenamiento: la app sigue funcionando en memoria */
    }
  }, [datos]);
  const valor = useMemo(() => ({ datos, hacer, nuevoId, ahora }), [datos]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useDatos(): Almacen {
  const c = useContext(Contexto);
  if (!c) throw new Error('useDatos fuera de ProveedorDatos');
  return c;
}
