import { isoDia } from '../dominio/calculos';
import type { Actividad, Contacto, Datos, Etapa, Negocio, Persona, Tarea } from '../dominio/tipos';

/**
 * Datos de ejemplo de una pequeña agencia de software en Medellín.
 * Todas las fechas se calculan desde `hoy`, para que el demo se vea vivo cualquier día que se abra.
 */
export function semilla(hoy = new Date()): Datos {
  const dia = (offset: number) => {
    const d = new Date(hoy);
    d.setDate(d.getDate() + offset);
    return isoDia(d);
  };
  const a = (offset: number, hhmm: string) => `${dia(offset)}T${hhmm}`;
  const M = 1_000_000;

  const personas: Persona[] = [
    { id: 'DG', nombre: 'Duan', iniciales: 'DG', color: '#4f46e5' },
    { id: 'LM', nombre: 'Laura', iniciales: 'LM', color: '#0f766e' },
    { id: 'AR', nombre: 'Andrés', iniciales: 'AR', color: '#be185d' },
  ];

  const contactos: Contacto[] = [
    ['c1', 'Felipe Ríos', 'Dueño', 'Café del Parque', 'Medellín'],
    ['c2', 'Natalia Gómez', 'Gerente', 'Moda Laureles', 'Medellín'],
    ['c3', 'Dra. Paula Vélez', 'Directora', 'Clínica Dental Sonrisa', 'Envigado'],
    ['c4', 'María Cárdenas', 'Directora de mercadeo', 'Estudio Norte', 'Envigado'],
    ['c5', 'Hernán Ospina', 'Gerente', 'Ferretería El Tornillo', 'Itagüí'],
    ['c6', 'Camila Restrepo', 'Jefa de proyectos', 'Constructora Altamira', 'Medellín'],
    ['c7', 'Sergio Mejía', 'Administrador', 'Gimnasio Fuerte', 'Bello'],
    ['c8', 'Rosa Henao', 'Propietaria', 'Panadería La Espiga', 'Sabaneta'],
    ['c9', 'Juliana Arango', 'Coordinadora de mercadeo', 'Hotel Poblado Plaza', 'Medellín'],
    ['c10', 'Carlos Zapata', 'Gerente comercial', 'Distribuidora Andina', 'Rionegro'],
    ['c11', 'Valentina Cruz', 'Fundadora', 'Yoga Casa Luz', 'Medellín'],
    ['c12', 'Diego Salazar', 'Director', 'Colegio Los Pinos', 'La Ceja'],
  ].map(([id, nombre, cargo, empresa, ciudad], i) => ({
    id: id!, nombre: nombre!, cargo: cargo!, empresa: empresa!, ciudad: ciudad!,
    telefono: `+57 30${(i % 9) + 1} ${String(410 + i * 37).slice(0, 3)} ${String(2000 + i * 413).slice(0, 4)}`,
    correo: `${nombre!.split(' ')[0]!.toLowerCase().replace('.', '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')}@${empresa!.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '')}.co`,
  }));

  type Fila = [string, string, string, number, Etapa, string, number, number, string, number, string | null, boolean];
  // id, título, contacto, valor (M), etapa, responsable, creado (días atrás), quieto (días), origen, cierre (días), ganado (días atrás), perdido
  const filas: Fila[] = [
    ['n1', 'Página web nueva', 'c1', 8, 0, 'DG', 2, 2, 'Instagram', 40, null, false],
    ['n2', 'Tienda en línea', 'c2', 24, 0, 'LM', 1, 1, 'Formulario web', 50, null, false],
    ['n3', 'App de reservas', 'c3', 32, 1, 'AR', 9, 4, 'Feria de emprendimiento', 45, null, false],
    ['n4', 'Rediseño + SEO', 'c4', 18, 2, 'DG', 25, 12, 'Referido por Café del Parque', 24, null, false],
    ['n5', 'Sistema de inventario', 'c5', 15, 1, 'LM', 14, 3, 'Google', 35, null, false],
    ['n6', 'Portal de clientes', 'c6', 60, 2, 'AR', 30, 6, 'LinkedIn', 30, null, false],
    ['n7', 'Mantenimiento anual', 'c7', 9, 3, 'DG', 40, 14, 'Cliente actual', 10, null, false],
    ['n8', 'Integración con Siigo', 'c8', 7, 3, 'LM', 20, 1, 'Referido', 8, null, false],
    ['n9', 'Landing de campaña', 'c9', 5, 0, 'AR', 1, 1, 'Correo', 20, null, false],
    ['n10', 'E-commerce B2B', 'c10', 46, 4, 'DG', 60, 1, 'Evento de Procolombia', 0, '1', false],
    ['n11', 'App de clases', 'c11', 12, 4, 'LM', 70, 30, 'Instagram', 0, '40', false],
    ['n12', 'Plataforma de matrículas', 'c12', 22, 4, 'AR', 120, 80, 'Licitación', 0, '75', false],
    ['n13', 'Chatbot de WhatsApp', 'c2', 6, 2, 'DG', 50, 35, 'Cliente actual', 0, null, true],
    ['n14', 'Sitio para sedes', 'c7', 14, 4, 'DG', 150, 110, 'Cliente actual', 0, '105', false],
    ['n15', 'Catálogo digital', 'c5', 4, 4, 'LM', 100, 12, 'Google', 0, '16', false],
  ];
  const contacto = (id: string) => contactos.find((c) => c.id === id)!;
  const negocios: Negocio[] = filas.map(([id, titulo, c, v, etapa, resp, creado, quieto, origen, cierre, ganado, perdido]) => ({
    id, titulo, empresa: contacto(c).empresa, contactoId: c, valor: v * M, etapa, responsable: resp, origen,
    creado: dia(-creado), ultimoMovimiento: dia(-quieto), cierreEsperado: dia(cierre),
    ganadoEn: ganado === null ? null : dia(-Number(ganado)), perdido,
  }));

  const act = (id: string, negocioId: string, tipo: Actividad['tipo'], titulo: string, texto: string, fecha: string, autor: string): Actividad =>
    ({ id, negocioId, tipo, titulo, texto, fecha, autor });
  const actividades: Actividad[] = [
    act('a1', 'n4', 'correo', 'Propuesta enviada por correo', 'Rediseño del sitio, SEO local para Envigado y 3 meses de soporte. $18 M en 3 pagos.', a(-12, '16:20'), 'DG'),
    act('a2', 'n4', 'llamada', 'Llamada de descubrimiento · 35 min', 'Quieren más citas desde Google. Hoy el 80 % les llega por Instagram. Deciden María y el socio, Jorge.', a(-16, '11:00'), 'DG'),
    act('a3', 'n4', 'whatsapp', 'WhatsApp con María', 'Pidió ejemplos de sitios para estudios de arquitectura. Le mandé 3 del portafolio.', a(-19, '17:42'), 'DG'),
    act('a4', 'n4', 'nota', 'Llegó referido', 'Café del Parque nos recomendó. Ojo: tienen presupuesto aprobado para el primer trimestre.', a(-25, '09:10'), 'DG'),
    act('a5', 'n8', 'etapa', 'Pasó a Negociación', 'Aceptaron el alcance; falta definir la fecha de arranque.', a(-1, '15:05'), 'LM'),
    act('a6', 'n8', 'llamada', 'Llamada con Rosa', 'Quiere que las ventas del POS lleguen solas a Siigo. Le preocupa el cierre de mes.', a(-6, '10:00'), 'LM'),
    act('a7', 'n9', 'nota', 'Negocio creado', 'Campaña de temporada para enero. Juliana pidió cotización por correo.', a(-1, '12:30'), 'AR'),
    act('a8', 'n10', 'etapa', '¡Negocio ganado!', 'Firmaron el contrato. Arranque el 8 de enero.', a(-1, '18:10'), 'DG'),
    act('a9', 'n6', 'reunion', 'Reunión en obra', 'Recorrimos el proyecto Altamira 2. Quieren que los compradores vean el avance de su apartamento.', a(-6, '08:30'), 'AR'),
    act('a10', 'n7', 'correo', 'Contrato enviado', 'Renovación por 12 meses con 2 horas de soporte al mes.', a(-14, '09:40'), 'DG'),
    act('a11', 'n3', 'whatsapp', 'Demo pedida', 'La doctora quiere ver cómo reservan los pacientes desde el celular.', a(-4, '19:15'), 'AR'),
    act('a12', 'n5', 'llamada', 'Dudas de precio', 'Comparan con un software enlatado de $90 mil al mes. Hay que mostrar el ahorro en tiempo.', a(-3, '14:00'), 'LM'),
  ];

  const t = (id: string, negocioId: string, tipo: Tarea['tipo'], titulo: string, cuando: string, hecha = false): Tarea =>
    ({ id, negocioId, tipo, titulo, cuando, hecha });
  const tareas: Tarea[] = [
    t('t1', 'n10', 'reunion', 'Reunión de arranque', a(0, '09:00'), true),
    t('t2', 'n4', 'llamada', 'Seguimiento a la propuesta', a(0, '10:30')),
    t('t3', 'n1', 'whatsapp', 'Mandar casos de éxito de restaurantes', a(0, '12:00')),
    t('t4', 'n9', 'llamada', 'Llamar a Juliana', a(0, '15:00')),
    t('t5', 'n8', 'correo', 'Enviar contrato final', a(-1, '17:00')),
    t('t6', 'n3', 'correo', 'Enviar demo grabada', a(1, '10:00')),
    t('t7', 'n6', 'reunion', 'Ajustar alcance de la fase 1', a(2, '09:30')),
    t('t8', 'n7', 'llamada', 'Preguntar por la firma', a(3, '11:00')),
    t('t9', 'n5', 'whatsapp', 'Mandar comparación de costos', a(1, '16:00')),
    t('t10', 'n2', 'reunion', 'Primera reunión', a(2, '15:00')),
  ];

  return { version: 1, generado: dia(0), yo: 'DG', metaMes: 70 * M, personas, contactos, negocios, actividades, tareas };
}
