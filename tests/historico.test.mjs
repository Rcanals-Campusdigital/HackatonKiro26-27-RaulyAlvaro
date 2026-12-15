/**
 * historico.test.mjs — Agrupación de donaciones por ejercicio (node --test). Datos ficticios.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sumarImportes, donacionesDelEjercicio, agruparPorEjercicio } from '../src/js/historico.js';

const donaciones = [
  { id: 'DON010', donante_id: 'D001', fecha: '2023-12-31', importe: 10, forma_pago: 'efectivo' },
  { id: 'DON011', donante_id: 'D001', fecha: '2024-01-01', importe: 0.1, forma_pago: 'tarjeta' },
  { id: 'DON012', donante_id: 'D001', fecha: '2024-12-31', importe: 0.2, forma_pago: 'tarjeta' },
  { id: 'DON013', donante_id: 'D001', fecha: '2025-01-01', importe: 30, forma_pago: 'transferencia' },
  { id: 'DON014', donante_id: 'D002', fecha: '2024-06-15', importe: 99, forma_pago: 'efectivo' },
  { id: 'DON009', donante_id: 'D001', fecha: '2024-01-01', importe: 5, forma_pago: 'efectivo' },
];

test('sumarImportes no arrastra errores de coma flotante', () => {
  assert.equal(sumarImportes([0.1, 0.2]), 0.3);
  assert.equal(sumarImportes([75.5, 120, 0.05]), 195.55);
  assert.equal(sumarImportes([]), 0);
});

test('donacionesDelEjercicio respeta el año natural: 31 de diciembre y 1 de enero', () => {
  const de2024 = donacionesDelEjercicio(donaciones, 'D001', 2024);
  assert.deepEqual(de2024.map(d => d.id), ['DON009', 'DON011', 'DON012']);
  assert.ok(!de2024.some(d => d.fecha === '2023-12-31' || d.fecha === '2025-01-01'));
});

test('donacionesDelEjercicio solo devuelve las del donante indicado, ordenadas por fecha', () => {
  const resultado = donacionesDelEjercicio(donaciones, 'D002', '2024');
  assert.deepEqual(resultado.map(d => d.id), ['DON014']);
  const orden = donacionesDelEjercicio(donaciones, 'D001', '2024').map(d => d.fecha);
  assert.deepEqual(orden, [...orden].sort());
});

test('donacionesDelEjercicio devuelve una lista vacía si el donante no tiene donaciones ese año', () => {
  assert.deepEqual(donacionesDelEjercicio(donaciones, 'D001', 2022), []);
  assert.deepEqual(donacionesDelEjercicio(donaciones, 'D999', 2024), []);
});

test('agruparPorEjercicio agrupa, ordena del más reciente al más antiguo y suma en céntimos', () => {
  const grupos = agruparPorEjercicio(donaciones.filter(d => d.donante_id === 'D001'));
  assert.deepEqual(grupos.map(g => g.ejercicio), ['2025', '2024', '2023']);
  assert.deepEqual(grupos.map(g => g.total), [30, 5.3, 10]);
  assert.deepEqual(grupos[1].donaciones.map(d => d.id), ['DON009', 'DON011', 'DON012']);
});

test('agruparPorEjercicio devuelve una lista vacía sin donaciones y no modifica la entrada', () => {
  assert.deepEqual(agruparPorEjercicio([]), []);
  const copia = JSON.stringify(donaciones);
  agruparPorEjercicio(donaciones);
  donacionesDelEjercicio(donaciones, 'D001', 2024);
  assert.equal(JSON.stringify(donaciones), copia);
});
