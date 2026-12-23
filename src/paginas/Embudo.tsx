import { useState } from 'react';
import { useDatos } from '../datos/almacen';
import { diasQuieto, estancado, fechaCorta, ganadoEnMes, hora, millones, pronostico, totalAbierto } from '../dominio/calculos';
import { ETAPAS, GANADO, type Datos, type Etapa, type Negocio } from '../dominio/tipos';
import { Avatar, Dato, Icono } from '../ui/comun';
import { NuevoNegocio } from './NuevoNegocio';

type Filtro = 'Todos' | 'Míos' | 'Estancados';

/** La tarea pendiente más próxima de un negocio. */
export function proximoPaso(d: Datos, negocioId: string) {
  return d.tareas.filter((t) => t.negocioId === negocioId && !t.hecha).sort((a, b) => a.cuando.localeCompare(b.cuando))[0];
}

export function Embudo() {
  const { datos, hacer } = useDatos();
  const hoy = new Date();
  const [filtro, setFiltro] = useState<Filtro>('Todos');
  const [sel, setSel] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [encima, setEncima] = useState<number | null>(null);
  const [nuevo, setNuevo] = useState(false);

  const vivos = datos.negocios.filter((n) => !n.perdido);
  const visibles = vivos.filter(
    (n) => filtro === 'Todos' || (filtro === 'Míos' && n.responsable === datos.yo) || (filtro === 'Estancados' && estancado(n, hoy)),
  );
  // En "Ganado" solo se ven los del mes, para que la columna no crezca para siempre.
  const enColumna = (i: number) =>
    visibles
      .filter((n) => n.etapa === i && (i < GANADO || (n.ganadoEn && ganadoEnMes([n], hoy) > 0)))
      .sort((a, b) => b.valor - a.valor);

  const abiertos = vivos.filter((n) => n.etapa < GANADO);
  const ganado = ganadoEnMes(datos.negocios, hoy);
  const nEstancados = vivos.filter((n) => estancado(n, hoy)).length;
  const mes = hoy.toLocaleDateString('es-CO', { month: 'long' });
  const x = datos.negocios.find((n) => n.id === sel) ?? null;

  const soltar = (etapa: Etapa) => {
    if (arrastrando) hacer({ tipo: 'moverEtapa', id: arrastrando, etapa, autor: datos.yo });
    setArrastrando(null);
    setEncima(null);
  };

  return (
    <div className="pagina">
      <header className="encabezado">
        <div>
          <p>{mes.replace(/^./, (c) => c.toUpperCase())} · equipo comercial</p>
          <h1>Embudo de ventas</h1>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <div className="segmentos" role="group" aria-label="Filtrar negocios">
            {(['Todos', 'Míos', 'Estancados'] as Filtro[]).map((f) => (
              <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>{f}</button>
            ))}
          </div>
          <button type="button" className="boton" onClick={() => setNuevo(true)}>{Icono.mas}Nuevo negocio</button>
        </div>
      </header>

      <section className="resumen" aria-label="Resumen del embudo">
        <Dato etiqueta="En el embudo" pie={`${abiertos.length} negocios abiertos`}>{millones(totalAbierto(vivos))}</Dato>
        <Dato etiqueta="Pronóstico" pie="ponderado por probabilidad" color="var(--indigo-texto)">{millones(pronostico(vivos))}</Dato>
        <Dato
          etiqueta={`Ganado en ${mes}`}
          color="var(--verde)"
          pie={<div className="barrita" aria-hidden="true"><div style={{ width: `${Math.min(100, (ganado / datos.metaMes) * 100)}%` }} /></div>}
        >
          {millones(ganado)}
        </Dato>
        <Dato etiqueta="Estancados" pie="más de 10 días sin moverse" color={nEstancados ? '#b45309' : undefined}>{nEstancados}</Dato>
      </section>

      <div className={'embudo-cuerpo' + (x ? ' con-panel' : '')}>
        <section className="columnas" aria-label="Etapas del embudo">
          {ETAPAS.map((e, i) => {
            const ts = enColumna(i);
            return (
              <div
                key={e.nombre}
                className={'columna' + (encima === i && arrastrando ? ' encima' : '')}
                onDragOver={(ev) => { ev.preventDefault(); setEncima(i); }}
                onDragLeave={() => setEncima((v) => (v === i ? null : v))}
                onDrop={(ev) => { ev.preventDefault(); soltar(i as Etapa); }}
              >
                <div className="columna-cab">
                  <span className="punto" style={{ background: e.color }} />
                  <b>{e.nombre}</b>
                  <span className="cuenta">{ts.length}</span>
                  <span className="suma">{millones(ts.reduce((s, n) => s + n.valor, 0))}</span>
                </div>
                {ts.map((n) => (
                  <Tarjeta
                    key={n.id}
                    n={n}
                    seleccionada={sel === n.id}
                    arrastrando={arrastrando === n.id}
                    onAbrir={() => setSel(n.id)}
                    onArrastrar={(v) => setArrastrando(v ? n.id : null)}
                  />
                ))}
                {ts.length === 0 && <div className="vacia">{arrastrando ? 'Suelta aquí' : 'Sin negocios'}</div>}
              </div>
            );
          })}
        </section>

        {x && (
          <>
            <div className="velo" onClick={() => setSel(null)} />
            <Panel n={x} onCerrar={() => setSel(null)} />
          </>
        )}
      </div>

      {nuevo && <NuevoNegocio onCerrar={() => setNuevo(false)} />}
    </div>
  );
}

function Tarjeta({ n, seleccionada, arrastrando, onAbrir, onArrastrar }: {
  n: Negocio; seleccionada: boolean; arrastrando: boolean; onAbrir: () => void; onArrastrar: (v: boolean) => void;
}) {
  const { datos } = useDatos();
  const hoy = new Date();
  const dias = diasQuieto(n, hoy);
  const frio = estancado(n, hoy);
  const paso = proximoPaso(datos, n.id);
  return (
    <button
      type="button"
      className={'tarjeta-negocio' + (arrastrando ? ' arrastrando' : '')}
      aria-pressed={seleccionada}
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', n.id); onArrastrar(true); }}
      onDragEnd={() => onArrastrar(false)}
      onClick={onAbrir}
    >
      <span className="fila"><span className="titulo">{n.titulo}</span><Avatar id={n.responsable} /></span>
      <span className="empresa">{n.empresa}</span>
      <span className="fila" style={{ alignItems: 'center' }}>
        <span className="valor">{millones(n.valor)}</span>
        <span className={'pildora' + (frio ? ' alerta' : n.etapa === GANADO ? ' ok' : '')}>
          {n.etapa === GANADO ? 'Ganado' : dias === 0 ? 'Hoy' : dias === 1 ? '1 día' : `${dias} días`}
        </span>
      </span>
      <span className="siguiente">{Icono.check}{n.etapa === GANADO ? `Cerrado el ${fechaCorta(n.ganadoEn ?? n.ultimoMovimiento)}` : paso ? paso.titulo : 'Sin próximo paso'}</span>
    </button>
  );
}

function Panel({ n, onCerrar }: { n: Negocio; onCerrar: () => void }) {
  const { datos, hacer } = useDatos();
  const e = ETAPAS[n.etapa];
  const paso = proximoPaso(datos, n.id);
  const responsable = datos.personas.find((p) => p.id === n.responsable)?.nombre;
  return (
    <aside className="panel" aria-label="Negocio seleccionado">
      <div className="cab">
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: e.color, letterSpacing: '.04em' }}>{e.nombre.toUpperCase()}</div>
          <h2>{n.titulo}</h2>
          <div style={{ fontSize: 14, color: 'var(--suave)', marginTop: 2 }}>{n.empresa}</div>
        </div>
        <button type="button" className="cerrar" onClick={onCerrar} aria-label="Cerrar">×</button>
      </div>
      <div className="par">
        <div><div className="etq">Valor</div><b>{millones(n.valor)}</b></div>
        <div><div className="etq">Probabilidad</div><b>{Math.round(e.probabilidad * 100)} %</b></div>
      </div>
      <div className="proximo">
        <div className="etq">PRÓXIMO PASO</div>
        <div className="que">{paso ? paso.titulo : n.etapa === GANADO ? 'Negocio ganado' : 'Sin próximo paso agendado'}</div>
        <div className="cuando">
          {paso ? `${fechaCorta(paso.cuando)}${hora(paso.cuando) ? ', ' + hora(paso.cuando) : ''} · ` : ''}Responsable: {responsable}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <a className="boton oscuro" href={`#/negocio/${n.id}`}>Abrir ficha completa</a>
        <button
          type="button"
          className="boton claro"
          disabled={n.etapa === GANADO}
          onClick={() => hacer({ tipo: 'moverEtapa', id: n.id, etapa: (n.etapa + 1) as Etapa, autor: datos.yo })}
        >
          {n.etapa < GANADO ? `Mover a ${ETAPAS[n.etapa + 1]!.nombre}` : 'Ya está ganado'}
        </button>
      </div>
      <p style={{ margin: 0, fontSize: 12, color: 'var(--suave)' }}>Consejo: también puedes arrastrar las tarjetas entre columnas.</p>
    </aside>
  );
}
