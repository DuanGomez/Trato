import { useEffect } from 'react';
import { ProveedorDatos } from './datos/almacen';
import { Embudo } from './paginas/Embudo';
import { Hoy } from './paginas/Hoy';
import { FichaNegocio } from './paginas/Negocio';
import { Contactos, Reportes } from './paginas/Secciones';
import { useRuta } from './ruta';
import { Marco } from './ui/Marco';

const TITULOS: Record<string, string> = { hoy: 'Hoy', embudo: 'Embudo', contactos: 'Contactos', reportes: 'Reportes', negocio: 'Negocio' };

function Paginas() {
  const [seccion = 'hoy', id] = useRuta();
  useEffect(() => {
    document.title = `${TITULOS[seccion] ?? 'Trato'} · Trato`;
  }, [seccion]);
  let pagina;
  switch (seccion) {
    case 'embudo': pagina = <Embudo />; break;
    case 'negocio': pagina = <FichaNegocio key={id} id={id ?? ''} />; break;
    case 'contactos': pagina = <Contactos />; break;
    case 'reportes': pagina = <Reportes />; break;
    default: pagina = <Hoy />;
  }
  return <Marco actual={seccion}>{pagina}</Marco>;
}

export default function App() {
  return (
    <ProveedorDatos>
      <Paginas />
    </ProveedorDatos>
  );
}
