import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useDatos } from '../datos/almacen';
import { isoDia } from '../dominio/calculos';
import { ETAPAS, type Contacto, type Etapa, type Negocio } from '../dominio/tipos';
import { ir } from '../ruta';

/** Formulario corto para agregar un negocio: lo mínimo para que quede en el embudo. */
export function NuevoNegocio({ onCerrar }: { onCerrar: () => void }) {
  const { datos, hacer, nuevoId } = useDatos();
  const ref = useRef<HTMLDialogElement>(null);
  const en30 = new Date();
  en30.setDate(en30.getDate() + 30);

  const [titulo, setTitulo] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [persona, setPersona] = useState('');
  const [valor, setValor] = useState('');
  const [etapa, setEtapa] = useState<Etapa>(0);
  const [responsable, setResponsable] = useState(datos.yo);
  const [origen, setOrigen] = useState('');
  const [cierre, setCierre] = useState(isoDia(en30));
  const [error, setError] = useState('');

  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  const millonesEscritos = Number(valor.replace(/\./g, '').replace(',', '.'));
  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !empresa.trim()) return setError('Escribe qué se vende y a qué empresa.');
    if (!Number.isFinite(millonesEscritos) || millonesEscritos <= 0) return setError('El valor debe ser un número mayor que cero, en millones.');
    const existente = datos.contactos.find((c) => c.empresa.toLowerCase() === empresa.trim().toLowerCase());
    let contacto: Contacto | undefined;
    if (!existente && persona.trim()) {
      contacto = { id: nuevoId('c'), nombre: persona.trim(), cargo: '', empresa: empresa.trim(), ciudad: '', telefono: '', correo: '' };
    }
    const hoy = isoDia(new Date());
    const negocio: Negocio = {
      id: nuevoId('n'), titulo: titulo.trim(), empresa: empresa.trim(), contactoId: existente?.id ?? contacto?.id ?? null,
      valor: Math.round(millonesEscritos * 1_000_000), etapa, responsable, origen: origen.trim(),
      creado: hoy, ultimoMovimiento: hoy, cierreEsperado: cierre, ganadoEn: etapa === 4 ? hoy : null, perdido: false,
    };
    hacer({ tipo: 'negocio', negocio, contacto });
    onCerrar();
    ir(`/negocio/${negocio.id}`);
  };

  return (
    <dialog ref={ref} className="modal" onClose={onCerrar} aria-labelledby="t-nuevo">
      <form onSubmit={enviar} noValidate>
        <h2 id="t-nuevo">Nuevo negocio</h2>
        <label className="campo-etq">¿Qué se vende?
          <input className="campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej.: Tienda en línea" autoFocus />
        </label>
        <div className="dos">
          <label className="campo-etq">Empresa
            <input className="campo" value={empresa} onChange={(e) => setEmpresa(e.target.value)} placeholder="Ej.: Moda Laureles" list="empresas" />
            <datalist id="empresas">{[...new Set(datos.contactos.map((c) => c.empresa))].map((e) => <option key={e} value={e} />)}</datalist>
          </label>
          <label className="campo-etq">Persona de contacto
            <input className="campo" value={persona} onChange={(e) => setPersona(e.target.value)} placeholder="Opcional" />
          </label>
        </div>
        <div className="dos">
          <label className="campo-etq">Valor (millones de pesos)
            <input className="campo" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Ej.: 12,5" />
          </label>
          <label className="campo-etq">Cierre esperado
            <input className="campo" type="date" value={cierre} onChange={(e) => setCierre(e.target.value)} />
          </label>
        </div>
        <div className="dos">
          <label className="campo-etq">Etapa
            <select className="campo" value={etapa} onChange={(e) => setEtapa(Number(e.target.value) as Etapa)}>
              {ETAPAS.slice(0, 4).map((e, i) => <option key={e.nombre} value={i}>{e.nombre}</option>)}
            </select>
          </label>
          <label className="campo-etq">Responsable
            <select className="campo" value={responsable} onChange={(e) => setResponsable(e.target.value)}>
              {datos.personas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </label>
        </div>
        <label className="campo-etq">¿Cómo llegó?
          <input className="campo" value={origen} onChange={(e) => setOrigen(e.target.value)} placeholder="Ej.: Instagram, referido, feria…" />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="botones">
          <button type="button" className="boton claro" onClick={onCerrar}>Cancelar</button>
          <button type="submit" className="boton">Crear negocio</button>
        </div>
      </form>
    </dialog>
  );
}
