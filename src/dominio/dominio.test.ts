import { describe, expect, it } from 'vitest';
import { reducir } from '../datos/almacen';
import { semilla } from '../datos/semilla';
import {
  conversion, diasQuieto, estancado, ganadoEnMes, ganadoPorMes, millones, pronostico, tareasDeHoy, totalAbierto, vencida,
} from './calculos';
import type { Negocio } from './tipos';

const hoy = new Date(2026, 11, 22, 9, 0);
const base: Negocio = {
  id: 'x', titulo: 'X', empresa: 'E', contactoId: null, valor: 10_000_000, etapa: 2, responsable: 'DG', origen: '',
  creado: '2026-12-01', ultimoMovimiento: '2026-12-10', cierreEsperado: '2027-01-15', ganadoEn: null, perdido: false,
};

describe('cálculos del embudo', () => {
  it('cuenta los días sin movimiento y marca estancados desde 10', () => {
    expect(diasQuieto(base, hoy)).toBe(12);
    expect(estancado(base, hoy)).toBe(true);
    expect(estancado({ ...base, ultimoMovimiento: '2026-12-13' }, hoy)).toBe(false);
  });

  it('un negocio ganado o perdido nunca está estancado', () => {
    expect(estancado({ ...base, etapa: 4 }, hoy)).toBe(false);
    expect(estancado({ ...base, perdido: true }, hoy)).toBe(false);
  });

  it('pondera el pronóstico por la probabilidad de la etapa', () => {
    const ns = [base, { ...base, id: 'y', etapa: 3 as const }, { ...base, id: 'z', etapa: 4 as const }];
    expect(pronostico(ns)).toBe(10_000_000 * 0.5 + 10_000_000 * 0.75);
    expect(totalAbierto(ns)).toBe(20_000_000);
  });

  it('suma lo ganado solo en el mes pedido', () => {
    const ns = [{ ...base, etapa: 4 as const, ganadoEn: '2026-12-05' }, { ...base, id: 'b', etapa: 4 as const, ganadoEn: '2026-11-30' }];
    expect(ganadoEnMes(ns, hoy)).toBe(10_000_000);
    const meses = ganadoPorMes(ns, hoy, 3);
    expect(meses.map((m) => m.valor)).toEqual([0, 10_000_000, 10_000_000]);
  });

  it('calcula la conversión acumulada por etapa', () => {
    const ns = [{ ...base, etapa: 0 as const }, { ...base, etapa: 2 as const }, { ...base, etapa: 4 as const }, { ...base, etapa: 4 as const }];
    expect(conversion(ns)).toEqual([100, 75, 75, 50, 50]);
  });

  it('formatea millones como se dice en Colombia', () => {
    expect(millones(18_000_000)).toBe('$18 M');
    expect(millones(7_500_000)).toBe('$7,5 M');
    expect(millones(850_000)).toBe('$850 mil');
  });
});

describe('tareas del día', () => {
  const d = semilla(hoy);

  it('incluye las de hoy y las vencidas sin hacer, en orden', () => {
    const lista = tareasDeHoy(d.tareas, hoy);
    expect(lista.map((t) => t.id)).toEqual(['t5', 't1', 't2', 't3', 't4']);
    expect(vencida(lista[0]!, hoy)).toBe(true);
  });
});

describe('acciones', () => {
  it('mover de etapa registra la actividad y reinicia los días quieto', () => {
    const d = semilla(hoy);
    const r = reducir(d, { tipo: 'moverEtapa', id: 'n4', etapa: 3, autor: 'DG' });
    const n = r.negocios.find((x) => x.id === 'n4')!;
    expect(n.etapa).toBe(3);
    expect(r.actividades[0]!.titulo).toBe('Pasó a Negociación');
    expect(diasQuieto(n, new Date())).toBe(0);
  });

  it('ganar un negocio guarda la fecha de cierre', () => {
    const r = reducir(semilla(hoy), { tipo: 'moverEtapa', id: 'n8', etapa: 4, autor: 'LM' });
    expect(r.negocios.find((x) => x.id === 'n8')!.ganadoEn).not.toBeNull();
    expect(r.actividades[0]!.titulo).toBe('¡Negocio ganado!');
  });

  it('marcar perdido lo saca del embudo abierto', () => {
    const d = semilla(hoy);
    const antes = totalAbierto(d.negocios);
    const r = reducir(d, { tipo: 'perdido', id: 'n6', perdido: true, motivo: 'Eligieron otra agencia', autor: 'AR' });
    expect(totalAbierto(r.negocios)).toBe(antes - 60_000_000);
  });
});
