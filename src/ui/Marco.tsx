import type { ReactNode } from 'react';
import { useDatos } from '../datos/almacen';
import { Icono } from './comun';

const SECCIONES = [
  { ruta: 'hoy', nombre: 'Hoy', icono: Icono.hoy },
  { ruta: 'embudo', nombre: 'Embudo', icono: Icono.embudo },
  { ruta: 'contactos', nombre: 'Contactos', icono: Icono.contactos },
  { ruta: 'reportes', nombre: 'Reportes', icono: Icono.reportes },
] as const;

export function Marco({ actual, children }: { actual: string; children: ReactNode }) {
  const { hacer } = useDatos();
  const activo = actual === 'negocio' ? 'embudo' : actual;
  return (
    <div className="app">
      <nav className="riel" aria-label="Secciones">
        <a className="logo" href="#/hoy" aria-label="Trato, inicio">t</a>
        {SECCIONES.map((s) => (
          <a key={s.ruta} className="seccion" href={`#/${s.ruta}`} aria-current={activo === s.ruta ? 'page' : undefined}>
            {s.icono}
            <span className="tip">{s.nombre}</span>
            <span className="solo-lector">{s.nombre}</span>
          </a>
        ))}
        <a
          className="seccion abajo"
          href="#/hoy"
          onClick={(e) => {
            e.preventDefault();
            if (confirm('¿Volver a los datos de ejemplo? Se borran los cambios que hiciste en este navegador.')) hacer({ tipo: 'reiniciar' });
          }}
        >
          {Icono.reiniciar}
          <span className="tip">Reiniciar demo</span>
          <span className="solo-lector">Reiniciar demo</span>
        </a>
      </nav>
      <div className="contenido">{children}</div>
      <nav className="barra-movil" aria-label="Secciones">
        {SECCIONES.map((s) => (
          <a key={s.ruta} href={`#/${s.ruta}`} aria-current={activo === s.ruta ? 'page' : undefined}>
            {s.icono}
            {s.nombre}
          </a>
        ))}
      </nav>
    </div>
  );
}
