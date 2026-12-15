/**
 * store.test.mjs — Pruebas de la capa de datos (node --test tests/).
 * Usan un localStorage simulado en memoria y datos ficticios.
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const memoria = new Map();
globalThis.localStorage = {
  getItem: clave => (memoria.has(clave) ? memoria.get(clave) : null),
  setItem: (clave, valor) => memoria.set(clave, String(valor)),
  removeItem: clave => memoria.delete(clave),
};

let descargas = 0;
globalThis.fetch = async ruta => {
  descargas += 1;
  return { json: async () => JSON.parse(readFileSync(new URL(ruta, import.meta.url), 'utf8')) };
};
const { initStore, getEntidad, getDonantes, getDonaciones, saveDonante, saveDonacion, updateDonante, suprimirDonante } =
  await import('../src/js/store.js');
const { VERSION_POLITICA, VERSION_ESQUEMA } = await import('../src/js/constantes.js');

const DOMICILIO = { calle: 'Calle Inventada, 1', cp: '28001', municipio: 'Madrid', provincia: 'Madrid' };
const DATOS = { nombre: 'Persona Ficticia', nif: '00000001R', domicilio: DOMICILIO };

/** Carga en el almacén simulado los datos indicados. */
function cargar({ donantes = [], donaciones = [], version = null }) {
  memoria.clear();
  memoria.set('ong_entidad', '{}');
  memoria.set('ong_donantes', JSON.stringify(donantes));
  memoria.set('ong_donaciones', JSON.stringify(donaciones));
  if (version !== null) memoria.set('ong_version_esquema', String(version));
}

beforeEach(() => {
  descargas = 0;
  cargar({});
});

test('la migración convierte el consentimiento booleano en un objeto y conserva los datos', async () => {
  const antiguo = { id: 'D001', ...DATOS, fecha_alta: '2024-01-15', consentimiento_rgpd: true };
  cargar({ donantes: [antiguo], donaciones: [{ id: 'DON001', donante_id: 'D001', importe: 10 }] });
  await initStore();
  const [donante] = getDonantes();
  assert.deepEqual(donante.consentimiento_rgpd, {
    aceptado: true,
    fecha: '2024-01-15T00:00:00.000Z',
    version_politica: 'anterior-a-1.0',
  });
  assert.equal(donante.nombre, DATOS.nombre);
  assert.equal(getDonaciones().length, 1);
  assert.equal(memoria.get('ong_version_esquema'), String(VERSION_ESQUEMA));
});

test('la migración es idempotente', async () => {
  cargar({ donantes: [{ id: 'D001', ...DATOS, fecha_alta: '2024-01-15', consentimiento_rgpd: true }] });
  await initStore();
  const tras1 = memoria.get('ong_donantes');
  await initStore();
  assert.equal(memoria.get('ong_donantes'), tras1);
});

test('la migración no toca a los donantes que ya tienen el objeto de consentimiento', async () => {
  const nuevo = {
    id: 'D001', ...DATOS, fecha_alta: '2024-01-15',
    consentimiento_rgpd: { aceptado: true, fecha: '2024-01-15T10:30:00.000Z', version_politica: '1.0' },
  };
  cargar({ donantes: [nuevo], version: 1 });
  await initStore();
  assert.deepEqual(getDonantes()[0], nuevo);
});

test('saveDonante registra el consentimiento con fecha ISO con hora y la versión vigente', () => {
  const donante = saveDonante(DATOS);
  assert.equal(donante.id, 'D001');
  assert.equal(donante.consentimiento_rgpd.aceptado, true);
  assert.equal(donante.consentimiento_rgpd.version_politica, VERSION_POLITICA);
  assert.match(donante.consentimiento_rgpd.fecha, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
});

test('updateDonante rectifica los datos y conserva id, fecha de alta y consentimiento', () => {
  const original = saveDonante(DATOS);
  const actualizado = updateDonante(original.id, { nombre: 'Nombre Rectificado', nif: '00000002W', domicilio: DOMICILIO });
  assert.equal(actualizado.nombre, 'Nombre Rectificado');
  assert.equal(actualizado.nif, '00000002W');
  assert.equal(actualizado.id, original.id);
  assert.equal(actualizado.fecha_alta, original.fecha_alta);
  assert.deepEqual(actualizado.consentimiento_rgpd, original.consentimiento_rgpd);
});

test('updateDonante devuelve null si el donante no existe o tiene el tratamiento limitado', () => {
  assert.equal(updateDonante('D999', DATOS), null);
  const donante = saveDonante(DATOS);
  saveDonacion({ donante_id: donante.id, fecha: '2024-03-10', importe: '50', forma_pago: 'tarjeta' });
  suprimirDonante(donante.id);
  assert.equal(updateDonante(donante.id, { ...DATOS, nombre: 'Otro' }), null);
  assert.equal(getDonantes()[0].nombre, DATOS.nombre);
});

test('suprimirDonante elimina al donante que no tiene donaciones', () => {
  const donante = saveDonante(DATOS);
  assert.equal(suprimirDonante(donante.id), 'eliminado');
  assert.equal(getDonantes().length, 0);
});

test('suprimirDonante conserva al donante con donaciones y limita el tratamiento', () => {
  const donante = saveDonante(DATOS);
  saveDonacion({ donante_id: donante.id, fecha: '2024-03-10', importe: '50', forma_pago: 'tarjeta' });
  assert.equal(suprimirDonante(donante.id), 'limitado');
  assert.equal(getDonantes().length, 1);
  assert.equal(getDonaciones().length, 1);
  assert.ok(getDonantes()[0].tratamiento_limitado.fecha);
});

test('suprimirDonante devuelve null si el donante no existe', () => {
  assert.equal(suprimirDonante('D999'), null);
});

test('saveDonacion guarda la donación de un donante válido con el importe numérico', () => {
  const donante = saveDonante(DATOS);
  const donacion = saveDonacion({ donante_id: donante.id, fecha: '2024-03-10', importe: '25.50', forma_pago: 'efectivo' });
  assert.equal(donacion.id, 'DON001');
  assert.equal(donacion.importe, 25.5);
});

test('saveDonacion rechaza donantes inexistentes o con el tratamiento limitado', () => {
  assert.equal(saveDonacion({ donante_id: 'D999', fecha: '2024-03-10', importe: '10', forma_pago: 'tarjeta' }), null);
  const donante = saveDonante(DATOS);
  saveDonacion({ donante_id: donante.id, fecha: '2024-03-10', importe: '10', forma_pago: 'tarjeta' });
  suprimirDonante(donante.id);
  assert.equal(saveDonacion({ donante_id: donante.id, fecha: '2024-03-11', importe: '10', forma_pago: 'tarjeta' }), null);
  assert.equal(getDonaciones().length, 1);
});
test('saveDonacion no escribe nada en el almacén cuando devuelve null', () => {
  const donante = saveDonante(DATOS);
  saveDonacion({ donante_id: donante.id, fecha: '2024-03-10', importe: '10', forma_pago: 'tarjeta' });
  suprimirDonante(donante.id);
  const antes = memoria.get('ong_donaciones');
  assert.equal(saveDonacion({ donante_id: donante.id, fecha: '2024-03-11', importe: '10', forma_pago: 'tarjeta' }), null);
  assert.equal(saveDonacion({ donante_id: 'D999', fecha: '2024-03-11', importe: '10', forma_pago: 'tarjeta' }), null);
  assert.equal(memoria.get('ong_donaciones'), antes);
});
test('la migración 2→3 recarga la entidad con el destino de los donativos y no toca donantes ni donaciones', async () => {
  const donante = { id: 'D001', ...DATOS, fecha_alta: '2024-01-15', consentimiento_rgpd: { aceptado: true, fecha: '2024-01-15T10:30:00.000Z', version_politica: '1.0' } };
  const donacion = { id: 'DON001', donante_id: 'D001', fecha: '2024-03-10', importe: 10, forma_pago: 'tarjeta' };
  cargar({ donantes: [donante], donaciones: [donacion], version: 2 });
  memoria.set('ong_entidad', JSON.stringify({ denominacion: 'Entidad antigua' }));
  await initStore();
  assert.ok(getEntidad().destino_donativos.length > 0);
  assert.notEqual(getEntidad().denominacion, 'Entidad antigua');
  assert.deepEqual(getDonantes(), [donante]);
  assert.deepEqual(getDonaciones(), [donacion]);
  assert.equal(memoria.get('ong_version_esquema'), String(VERSION_ESQUEMA));
  assert.equal(descargas, 1);
  await initStore();
  assert.equal(descargas, 1);
});
