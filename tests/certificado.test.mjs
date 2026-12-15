/**
 * certificado.test.mjs — El certificado cumple el art. 24.3 de la Ley 49/2002 (node --test).
 * Usa los datos ficticios de data/. No necesita DOM: prueba la función pura que genera el HTML.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construirCertificado } from '../src/js/views/certificado.js';
import { formatearFecha, formatearImporte, formatearDomicilio } from '../src/js/format.js';

const leerJson = ruta => JSON.parse(readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8'));
const entidad = leerJson('data/entidad.json');
const donacion = leerJson('data/donaciones.json')[0];
const donante = leerJson('data/donantes.json').find(d => d.id === donacion.donante_id);
const html = construirCertificado({ entidad, donante, donacion, fechaEmision: '2025-01-10' });

/** Texto visible del certificado: sin etiquetas y con los espacios normalizados. */
const normalizar = cadena => cadena.replace(/<[^>]+>/g, ' ').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
const texto = normalizar(html);

test('(a) incluye el NIF y los datos de identificación de la entidad y del donante', () => {
  for (const dato of [entidad.denominacion, entidad.nif, entidad.domicilio, donante.nombre, donante.nif, formatearDomicilio(donante.domicilio)]) {
    assert.ok(texto.includes(dato), `falta: ${dato}`);
  }
});

test('(b) cita expresamente el artículo 16 de la Ley 49/2002', () => {
  assert.match(texto, /incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49\/2002/);
});

test('(c) incluye la fecha y el importe del donativo', () => {
  assert.ok(texto.includes(formatearFecha(donacion.fecha)));
  assert.ok(texto.includes(normalizar(formatearImporte(donacion.importe))));
});

test('(e) incluye el destino que la entidad dará al donativo', () => {
  assert.ok(entidad.destino_donativos.trim().length > 0);
  assert.ok(texto.includes('Destino del donativo'));
  assert.ok(texto.includes(entidad.destino_donativos));
});

test('(f) declara el carácter irrevocable con la salvedad de las normas civiles sobre revocación', () => {
  assert.match(texto, /carácter puro, simple e irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones/);
});

test('(d) no añade el documento acreditativo de la entrega, que solo aplica a donativos no dinerarios', () => {
  assert.ok(!/documento público|documento auténtico/i.test(texto));
});

test('incluye el número de certificado derivado de la donación', () => {
  assert.ok(texto.includes('CERT-2024-00001'));
});

test('escapa el HTML de los datos de la entidad', () => {
  const hostil = construirCertificado({
    entidad: { ...entidad, destino_donativos: '<script>alert(1)</script>' }, donante, donacion, fechaEmision: '2025-01-10',
  });
  assert.ok(!hostil.includes('<script>'));
  assert.ok(hostil.includes('&lt;script&gt;'));
});
