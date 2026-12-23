import { useEffect, useState } from 'react';

/** Router mínimo con el hash (#/facturas/f12): funciona en GitHub Pages sin configuración. */
export function useRuta(): string[] {
  const leer = () => window.location.hash.replace(/^#\/?/, '').split('?')[0]!.split('/').filter(Boolean);
  const [partes, setPartes] = useState(leer);
  useEffect(() => {
    const cambio = () => {
      setPartes(leer());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', cambio);
    return () => window.removeEventListener('hashchange', cambio);
  }, []);
  return partes;
}

export const ir = (ruta: string) => {
  window.location.hash = ruta;
};

export function parametro(nombre: string): string | null {
  const q = window.location.hash.split('?')[1];
  return q ? new URLSearchParams(q).get(nombre) : null;
}
