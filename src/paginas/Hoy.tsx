import { useDatos } from '../datos/almacen';
import { diasQuieto, estancado, ganadoEnMes, hace, hora, millones, tareasDeHoy, vencida } from '../dominio/calculos';
import { ETAPAS } from '../dominio/tipos';
import { Avatar, Icono, Sigla } from '../ui/comun';

function saludo(h: number) {
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function Hoy() {
  const { datos, hacer } = useDatos();
  const hoy = new Date();
  const yo = datos.personas.find((p) => p.id === datos.yo)!;
  const negocio = (id: string) => datos.negocios.find((n) => n.id === id);

  const tareas = tareasDeHoy(datos.tareas, hoy);
  const hechas = tareas.filter((t) => t.hecha).length;
  const frios = datos.negocios.filter((n) => estancado(n, hoy)).sort((a, b) => diasQuieto(b, hoy) - diasQuieto(a, hoy));

  const ganado = ganadoEnMes(datos.negocios, hoy);
  const falta = Math.max(0, datos.metaMes - ganado);
  const avance = Math.min(100, Math.round((ganado / datos.metaMes) * 100));
  // El negocio abierto más avanzado que, por sí solo, alcanza para llegar a la meta.
  const clave = datos.negocios
    .filter((n) => !n.perdido && n.etapa < 4 && n.etapa >= 2 && n.valor >= falta)
    .sort((a, b) => b.etapa - a.etapa || a.valor - b.valor)[0];

  const ayer = datos.actividades
    .filter((a) => a.tipo === 'etapa' || a.titulo === 'Negocio creado')
    .filter((a) => {
      const d = hace(a.fecha, hoy);
      return d === 'Ayer' || d === 'Hoy';
    })
    .slice(0, 3);

  const pendientes = tareas.length - hechas;
  const mes = hoy.toLocaleDateString('es-CO', { month: 'long' });

  return (
    <div className="hoy">
      <header>
        <p className="fecha">{hoy.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (c) => c.toUpperCase())}</p>
        <h1>{saludo(hoy.getHours())}, {yo.nombre}</h1>
        <p className="lead">
          {pendientes === 0
            ? 'Terminaste todo por hoy. Buen trabajo.'
            : `Tienes ${pendientes} ${pendientes === 1 ? 'pendiente' : 'pendientes'}${frios.length ? ` y ${frios.length} ${frios.length === 1 ? 'negocio que se está enfriando' : 'negocios que se están enfriando'}` : ''}.`}
        </p>
      </header>

      <section className="caja tareas" aria-labelledby="t-tareas">
        <div className="cab">
          <h2 id="t-tareas">Para hoy</h2>
          <span style={{ fontSize: 13, color: 'var(--suave)' }}>{hechas} de {tareas.length} hechas</span>
        </div>
        <ul>
          {tareas.map((t) => {
            const n = negocio(t.negocioId);
            return (
              <li key={t.id}>
                <button
                  type="button"
                  role="checkbox"
                  className="check"
                  aria-checked={t.hecha}
                  aria-label={`Marcar como hecha: ${t.titulo}`}
                  onClick={() => hacer({ tipo: 'tarea', id: t.id, hecha: !t.hecha })}
                >
                  {Icono.checkGrueso}
                </button>
                <Sigla tipo={t.tipo} />
                <span className={'tarea-txt' + (t.hecha ? ' hecha' : '')}>
                  <a href={`#/negocio/${t.negocioId}`}>{t.titulo}</a>
                  <span>{n ? `${n.titulo} · ${n.empresa}` : ''}</span>
                </span>
                <span className={'tarea-hora' + (vencida(t, hoy) ? ' vencida' : '')}>{vencida(t, hoy) ? `Vencida ${hace(t.cuando, hoy).toLowerCase()}` : hora(t.cuando)}</span>
              </li>
            );
          })}
          {tareas.length === 0 && <li style={{ color: 'var(--suave)' }}>No tienes nada agendado para hoy.</li>}
        </ul>
      </section>

      <div className="lateral">
        <section className="meta" aria-labelledby="t-meta">
          <h2 id="t-meta">Meta de {mes}</h2>
          <div className="cifra"><b>{millones(ganado)}</b><span>de {millones(datos.metaMes)}</span></div>
          <div className="barra" role="progressbar" aria-valuenow={avance} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la meta">
            <div style={{ width: `${avance}%` }} />
          </div>
          <p>
            {falta === 0
              ? <>¡Llegaste a la meta del mes! Todo lo que cierres ahora es extra.</>
              : clave
                ? <>Te faltan {millones(falta)}. Si cierras <b>{clave.titulo}</b>, llegas a la meta.</>
                : <>Te faltan {millones(falta)} para llegar a la meta.</>}
          </p>
        </section>

        <section className="caja frios" aria-labelledby="t-frios">
          <h2 id="t-frios">Se están enfriando</h2>
          <p>Más de 10 días sin contacto</p>
          {frios.map((n) => (
            <a key={n.id} href={`#/negocio/${n.id}`}>
              <span><b>{n.titulo}</b><span className="e">{n.empresa} · {millones(n.valor)}</span></span>
              <span className="pildora alerta">{diasQuieto(n, hoy)} días</span>
            </a>
          ))}
          {frios.length === 0 && <p style={{ margin: 0 }}>Ninguno. Todo el embudo se está moviendo.</p>}
        </section>
      </div>

      <section className="caja equipo" aria-labelledby="t-equipo">
        <h2 id="t-equipo">Lo último que movió el equipo</h2>
        <div className="movidas">
          {ayer.map((a) => {
            const n = negocio(a.negocioId);
            const persona = datos.personas.find((p) => p.id === a.autor);
            const ganada = a.titulo === '¡Negocio ganado!';
            return (
              <a key={a.id} className={'movida' + (ganada ? ' ganada' : '')} href={`#/negocio/${a.negocioId}`}>
                <Avatar id={a.autor} grande />
                <span>
                  {ganada ? (
                    <><b>{persona?.id === datos.yo ? 'Ganaste' : `${persona?.nombre} ganó`} {n?.titulo}</b> con {n?.empresa} · {n && millones(n.valor)}</>
                  ) : a.titulo === 'Negocio creado' ? (
                    <><b>{persona?.nombre}</b> agregó <b>{n?.titulo}</b> de {n?.empresa} · {n && millones(n.valor)}</>
                  ) : (
                    <><b>{persona?.nombre}</b> pasó <b>{n?.titulo}</b> a {n && ETAPAS[n.etapa].nombre} · {n && millones(n.valor)}</>
                  )}
                </span>
              </a>
            );
          })}
          {ayer.length === 0 && <p style={{ margin: 0, color: 'var(--suave)', fontSize: 14 }}>Nadie ha movido negocios desde ayer.</p>}
        </div>
      </section>
    </div>
  );
}
