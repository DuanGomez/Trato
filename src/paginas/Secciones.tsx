import { useState } from 'react';
import { useDatos } from '../datos/almacen';
import { abierto, conversion, ganadoPorMes, millones, mismoMes } from '../dominio/calculos';
import { ETAPAS, GANADO } from '../dominio/tipos';
import { Avatar, Icono, iniciales, wa } from '../ui/comun';

export function Contactos() {
  const { datos } = useDatos();
  const [q, setQ] = useState('');
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const filas = datos.contactos
    .filter((c) => norm(`${c.nombre} ${c.empresa} ${c.ciudad}`).includes(norm(q)))
    .sort((a, b) => a.empresa.localeCompare(b.empresa))
    .map((c) => {
      const negocios = datos.negocios.filter((n) => n.contactoId === c.id && !n.perdido);
      const activo = negocios.filter(abierto).sort((a, b) => b.etapa - a.etapa)[0];
      return { c, negocios, activo, total: negocios.filter((n) => n.etapa === GANADO).reduce((s, n) => s + n.valor, 0) };
    });

  return (
    <div className="pagina">
      <header className="encabezado">
        <div>
          <p>{datos.contactos.length} personas en {new Set(datos.contactos.map((c) => c.empresa)).size} empresas</p>
          <h1>Contactos</h1>
        </div>
        <label className="buscador">
          <span className="solo-lector">Buscar contacto</span>
          <input className="campo" type="search" placeholder="Buscar por nombre, empresa o ciudad" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </header>

      <div className="caja tabla-envoltura">
        <table className="tabla">
          <thead>
            <tr><th>Persona</th><th>Empresa</th><th>Negocio abierto</th><th>Ganado con ellos</th><th><span className="solo-lector">Acciones</span></th></tr>
          </thead>
          <tbody>
            {filas.map(({ c, activo, total }) => (
              <tr key={c.id}>
                <td>
                  <div className="nombre">
                    <span className="foto" aria-hidden="true">{iniciales(c.nombre)}</span>
                    <div><b>{c.nombre}</b><small>{c.cargo}</small></div>
                  </div>
                </td>
                <td>{c.empresa}<small>{c.ciudad}</small></td>
                <td>
                  {activo ? (
                    <a href={`#/negocio/${activo.id}`}>{activo.titulo}</a>
                  ) : (
                    <span style={{ color: 'var(--suave)' }}>—</span>
                  )}
                  {activo && <small><span style={{ color: ETAPAS[activo.etapa].color }}>●</span> {ETAPAS[activo.etapa].nombre} · {millones(activo.valor)}</small>}
                </td>
                <td>{total ? millones(total) : <span style={{ color: 'var(--suave)' }}>—</span>}</td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  {c.telefono && <a className="boton claro" style={{ minHeight: 36, padding: '0 12px', fontSize: 13 }} href={wa(c.telefono)} target="_blank" rel="noreferrer">{Icono.whatsapp}<span className="solo-lector">WhatsApp a {c.nombre}</span></a>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filas.length === 0 && <p style={{ padding: 20, margin: 0, color: 'var(--suave)' }}>Nadie coincide con “{q}”.</p>}
      </div>

      <div className="tarjetas-contacto">
        {filas.map(({ c, activo }) => (
          <div key={c.id} className="caja">
            <div className="persona" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span className="foto" style={{ width: 40, height: 40, borderRadius: '50%', background: '#e0e7ff', color: '#3730a3', display: 'grid', placeItems: 'center', fontWeight: 700 }} aria-hidden="true">{iniciales(c.nombre)}</span>
              <div style={{ flex: 1 }}><b>{c.nombre}</b><div style={{ fontSize: 13, color: 'var(--suave)' }}>{c.empresa} · {c.ciudad}</div></div>
              {c.telefono && <a className="boton claro" style={{ minHeight: 40, padding: '0 12px' }} href={wa(c.telefono)} target="_blank" rel="noreferrer">{Icono.whatsapp}<span className="solo-lector">WhatsApp</span></a>}
            </div>
            {activo && <a href={`#/negocio/${activo.id}`} style={{ fontSize: 14 }}>{activo.titulo} · {ETAPAS[activo.etapa].nombre} · {millones(activo.valor)}</a>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Reportes() {
  const { datos } = useDatos();
  const hoy = new Date();
  const meses = ganadoPorMes(datos.negocios, hoy, 6);
  const max = Math.max(...meses.map((m) => m.valor), 1);
  const conv = conversion(datos.negocios);
  const cerrados = datos.negocios.filter((n) => n.etapa === GANADO || n.perdido);
  const tasa = cerrados.length ? Math.round((cerrados.filter((n) => !n.perdido).length / cerrados.length) * 100) : 0;
  const ganados = datos.negocios.filter((n) => n.etapa === GANADO && !n.perdido);
  const ticket = ganados.length ? ganados.reduce((s, n) => s + n.valor, 0) / ganados.length : 0;
  const porPersona = datos.personas
    .map((p) => {
      const suyos = datos.negocios.filter((n) => n.responsable === p.id && !n.perdido);
      return {
        p,
        ganado: suyos.filter((n) => n.etapa === GANADO && n.ganadoEn && mismoMes(n.ganadoEn, hoy)).reduce((s, n) => s + n.valor, 0),
        abiertos: suyos.filter(abierto).length,
      };
    })
    .sort((a, b) => b.ganado - a.ganado);

  return (
    <div className="pagina">
      <header className="encabezado">
        <div><p>Últimos 6 meses</p><h1>Reportes</h1></div>
      </header>

      <section className="resumen" aria-label="Indicadores">
        <div className="dato"><div className="etq">Tasa de cierre</div><div className="num">{tasa} %</div><div className="pie">de los negocios que ya se definieron</div></div>
        <div className="dato"><div className="etq">Ticket promedio</div><div className="num">{millones(ticket)}</div><div className="pie">en {ganados.length} negocios ganados</div></div>
        <div className="dato"><div className="etq">Ganado en 6 meses</div><div className="num" style={{ color: 'var(--verde)' }}>{millones(meses.reduce((s, m) => s + m.valor, 0))}</div></div>
      </section>

      <div className="graficas">
        <section className="caja grafica" aria-labelledby="g-mes">
          <h2 id="g-mes">Ganado por mes</h2>
          <p className="sub">Valor de los negocios cerrados en cada mes</p>
          <div className="barras" role="img" aria-label={meses.map((m) => `${m.mes}: ${millones(m.valor)}`).join(', ')}>
            {meses.map((m, i) => (
              <div key={m.mes + i} className={'col' + (i === meses.length - 1 ? ' actual' : '')}>
                <b>{m.valor ? millones(m.valor).replace('$', '') : ''}</b>
                <i style={{ height: `${(m.valor / max) * 140}px` }} />
                <span>{m.mes}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="caja grafica" aria-labelledby="g-conv">
          <h2 id="g-conv">Dónde se queda el embudo</h2>
          <p className="sub">Porcentaje de negocios que llegó a cada etapa</p>
          <div className="embudo-vis">
            {ETAPAS.map((e, i) => (
              <div key={e.nombre} className="fila">
                <span>{e.nombre}</span>
                <div className="pista"><div style={{ width: `${conv[i]}%`, background: e.color }} /></div>
                <b>{conv[i]} %</b>
              </div>
            ))}
          </div>
        </section>

        <section className="caja grafica" aria-labelledby="g-equipo">
          <h2 id="g-equipo">Equipo este mes</h2>
          <p className="sub">Ganado y negocios abiertos por persona</p>
          <div className="ranking">
            {porPersona.map(({ p, ganado, abiertos }) => (
              <div key={p.id} className="fila">
                <Avatar id={p.id} grande />
                <span className="nom">{p.nombre}<small>{abiertos} abiertos</small></span>
                <b>{millones(ganado)}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
