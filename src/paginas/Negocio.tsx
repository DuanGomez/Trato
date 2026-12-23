import { useState } from 'react';
import { useDatos } from '../datos/almacen';
import { diasQuieto, estancado, fechaCorta, hace, hora, isoDia, millones } from '../dominio/calculos';
import { ETAPAS, GANADO, type Etapa, type Tarea, type TipoActividad } from '../dominio/tipos';
import { Icono, iniciales, Sigla, TIPOS, wa } from '../ui/comun';
import { proximoPaso } from './Embudo';

const REGISTRABLES: Exclude<TipoActividad, 'etapa'>[] = ['nota', 'llamada', 'whatsapp', 'correo', 'reunion'];

export function FichaNegocio({ id }: { id: string }) {
  const { datos, hacer, nuevoId, ahora } = useDatos();
  const hoy = new Date();
  const n = datos.negocios.find((x) => x.id === id);
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);

  const [tipo, setTipo] = useState<Exclude<TipoActividad, 'etapa'>>('llamada');
  const [texto, setTexto] = useState('');
  const [paso, setPaso] = useState('');
  const [pasoFecha, setPasoFecha] = useState(isoDia(manana));
  const [recien, setRecien] = useState<string | null>(null);

  if (!n) {
    return (
      <div className="pagina">
        <h1 className="display">No encontramos ese negocio</h1>
        <a href="#/embudo">Volver al embudo</a>
      </div>
    );
  }

  const contacto = datos.contactos.find((c) => c.id === n.contactoId);
  const historial = datos.actividades.filter((a) => a.negocioId === n.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const siguiente = proximoPaso(datos, n.id);
  const dias = diasQuieto(n, hoy);
  const responsable = datos.personas.find((p) => p.id === n.responsable)?.nombre;
  const ultima = historial.find((a) => a.tipo !== 'etapa');

  const registrar = () => {
    if (!texto.trim()) return;
    const id = nuevoId('a');
    const tarea: Tarea | undefined = paso.trim()
      ? { id: nuevoId('t'), negocioId: n.id, tipo: tipo === 'nota' ? 'llamada' : tipo, titulo: paso.trim(), cuando: `${pasoFecha}T09:00`, hecha: false }
      : undefined;
    hacer({
      tipo: 'actividad',
      actividad: { id, negocioId: n.id, tipo, autor: datos.yo, fecha: ahora(), titulo: tipo === 'nota' ? 'Nota' : `${TIPOS[tipo].nombre} registrada`, texto: texto.trim() },
      tarea,
    });
    setRecien(id);
    setTexto('');
    setPaso('');
  };

  return (
    <div>
      <header className="ficha-barra">
        <a className="volver" href="#/embudo">{Icono.atras}Embudo</a>
        {!n.perdido && (
          <ol className="pasos" aria-label="Etapa del negocio">
            {ETAPAS.map((e, i) => (
              <li key={e.nombre}>
                <button
                  type="button"
                  className={i < n.etapa ? 'pasado' : ''}
                  aria-current={i === n.etapa ? 'step' : undefined}
                  style={i === n.etapa ? { background: e.color } : undefined}
                  onClick={() => hacer({ tipo: 'moverEtapa', id: n.id, etapa: i as Etapa, autor: datos.yo })}
                >
                  {e.nombre}
                </button>
              </li>
            ))}
          </ol>
        )}
      </header>

      <div className="ficha">
        <aside>
          <div className="caja bloque">
            <div>
              <p className="empresa">{n.empresa}{contacto?.ciudad ? ` · ${contacto.ciudad}` : ''}</p>
              <h1>{n.titulo}</h1>
            </div>
            <div className="par">
              <div><div className="etq">Valor</div><b>{millones(n.valor)}</b></div>
              <div><div className="etq">{n.etapa === GANADO ? 'Cerrado' : 'Cierre esperado'}</div><b>{fechaCorta(n.etapa === GANADO ? n.ganadoEn ?? n.ultimoMovimiento : n.cierreEsperado)}</b></div>
            </div>
            {n.perdido ? (
              <div className="aviso perdido"><b>Negocio perdido.</b> Ya no cuenta en el embudo ni en el pronóstico.</div>
            ) : n.etapa === GANADO ? (
              <div className="aviso ganado"><b>¡Ganado!</b> Suma {millones(n.valor)} a la meta del mes en que se cerró.</div>
            ) : estancado(n, hoy) ? (
              <div className="aviso">
                <b>{dias} días sin moverse.</b>{' '}
                {ultima ? `Lo último fue: ${ultima.titulo.toLowerCase()}.` : ''} Un seguimiento hoy sube la probabilidad de cierre.
              </div>
            ) : null}
          </div>

          <div className="caja bloque">
            <h2 className="mini">CONTACTO PRINCIPAL</h2>
            {contacto ? (
              <>
                <div className="persona">
                  <span className="foto" aria-hidden="true">{iniciales(contacto.nombre)}</span>
                  <div><b style={{ fontSize: 15 }}>{contacto.nombre}</b><div style={{ fontSize: 13, color: 'var(--suave)' }}>{contacto.cargo || contacto.empresa}</div></div>
                </div>
                {(contacto.telefono || contacto.correo) && (
                  <div className="acciones-contacto">
                    {contacto.telefono && <a href={`tel:${contacto.telefono.replace(/\s/g, '')}`}>{Icono.llamar}Llamar</a>}
                    {contacto.telefono && <a href={wa(contacto.telefono)} target="_blank" rel="noreferrer">{Icono.whatsapp}WhatsApp</a>}
                    {contacto.correo && <a href={`mailto:${contacto.correo}?subject=${encodeURIComponent(n.titulo)}`}>{Icono.correo}Correo</a>}
                  </div>
                )}
              </>
            ) : (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--suave)' }}>Este negocio no tiene contacto todavía.</p>
            )}
            <dl className="datos-lista">
              <div><dt>Origen</dt><dd>{n.origen || '—'}</dd></div>
              <div><dt>Responsable</dt><dd>{responsable}</dd></div>
              <div><dt>Creado</dt><dd>{fechaCorta(n.creado)}</dd></div>
              <div><dt>Probabilidad</dt><dd>{n.perdido ? '0 %' : `${Math.round(ETAPAS[n.etapa].probabilidad * 100)} %`}</dd></div>
            </dl>
            {n.etapa < GANADO && (
              <button
                type="button"
                className={n.perdido ? 'boton claro' : 'boton peligro'}
                onClick={() => {
                  const motivo = n.perdido ? 'Se volvió a abrir.' : prompt('¿Por qué se perdió? (opcional)') ?? null;
                  if (motivo === null) return;
                  hacer({ tipo: 'perdido', id: n.id, perdido: !n.perdido, motivo: motivo || 'Sin motivo registrado.', autor: datos.yo });
                }}
              >
                {n.perdido ? 'Reabrir negocio' : 'Marcar como perdido'}
              </button>
            )}
          </div>
        </aside>

        <main>
          <section className="caja registro" aria-label="Registrar actividad">
            <div className="tipos" role="tablist" aria-label="Tipo de actividad">
              {REGISTRABLES.map((t) => (
                <button key={t} type="button" role="tab" aria-selected={tipo === t} onClick={() => setTipo(t)}>{TIPOS[t].nombre}</button>
              ))}
            </div>
            <label>
              <span className="solo-lector">Qué pasó</span>
              <textarea className="campo" rows={3} placeholder={TIPOS[tipo].ayuda} value={texto} onChange={(e) => setTexto(e.target.value)} />
            </label>
            <div className="pie">
              <div className="siguiente-paso">
                <label htmlFor="paso">Próximo paso:</label>
                <input id="paso" className="campo" value={paso} onChange={(e) => setPaso(e.target.value)} placeholder={siguiente ? siguiente.titulo : 'Ej.: Llamar para cerrar'} style={{ minWidth: 180 }} />
                <label htmlFor="paso-fecha" className="solo-lector">Fecha del próximo paso</label>
                <input id="paso-fecha" className="campo" type="date" value={pasoFecha} onChange={(e) => setPasoFecha(e.target.value)} />
              </div>
              <button type="button" className="boton" onClick={registrar} disabled={!texto.trim()}>Registrar {TIPOS[tipo].nombre.toLowerCase()}</button>
            </div>
            {siguiente && (
              <p style={{ margin: 0, fontSize: 13, color: 'var(--suave)' }}>
                Agendado: <b style={{ color: 'var(--tinta)' }}>{siguiente.titulo}</b> · {fechaCorta(siguiente.cuando)}{hora(siguiente.cuando) ? `, ${hora(siguiente.cuando)}` : ''}
              </p>
            )}
          </section>

          <section className="caja historial" aria-label="Historial">
            <ol>
              {historial.map((h) => (
                <li key={h.id} className={h.id === recien ? 'nuevo' : ''}>
                  <Sigla tipo={h.tipo} />
                  <div className="cuerpo">
                    <div className="linea1"><b>{h.titulo}</b><span>{hace(h.fecha, hoy)}{hora(h.fecha) ? `, ${hora(h.fecha)}` : ''}</span></div>
                    <p>{h.texto}</p>
                  </div>
                </li>
              ))}
              {historial.length === 0 && <li style={{ color: 'var(--suave)' }}>Todavía no hay actividad registrada.</li>}
            </ol>
          </section>
        </main>
      </div>
    </div>
  );
}
