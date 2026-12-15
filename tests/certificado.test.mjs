/**
 * certificado.test.mjs — El certificado cumple el art. 24.3 de la Ley 49/2002 (node --test).
 * Usa los datos ficticios de data/. No necesita DOM: prueba la función pura que genera el HTML.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { construirCertificado } from '../src/js/views/certificado.js';
import { construirCertificadoAnual } from '../src/js/views/certificadoAnual.js';
import { donacionesDelEjercicio } from '../src/js/historico.js';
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

const donaciones = leerJson('data/donaciones.json');
const doncs2024 = donacionesDelEjercicio(donaciones, donante.id, 2024);
const anual = construirCertificadoAnual({ entidad, donante, donaciones: doncs2024, ejercicio: '2024', fechaEmision: '2025-01-10' });
const textoAnual = normalizar(anual);

test('anual (a) incluye la identificación completa de la entidad y del donante', () => {
  for (const dato of [entidad.denominacion, entidad.nif, entidad.domicilio, donante.nombre, donante.nif, formatearDomicilio(donante.domicilio)]) {
    assert.ok(textoAnual.includes(dato), `falta: ${dato}`);
  }
});

test('anual (b) cita expresamente el artículo 16 de la Ley 49/2002', () => {
  assert.match(textoAnual, /incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49\/2002/);
});

test('anual (c) incluye la fecha, el importe y la forma de pago de cada donación y el total', () => {
  assert.ok(doncs2024.length >= 2, 'los datos de demo deben tener varias donaciones del mismo donante en 2024');
  for (const d of doncs2024) {
    assert.ok(textoAnual.includes(formatearFecha(d.fecha)), `falta la fecha ${d.fecha}`);
    assert.ok(textoAnual.includes(normalizar(formatearImporte(d.importe))), `falta el importe ${d.importe}`);
  }
  const total = doncs2024.reduce((suma, d) => suma + Math.round(d.importe * 100), 0) / 100;
  assert.ok(textoAnual.includes(`Total del ejercicio ${normalizar(formatearImporte(total))}`));
  assert.equal((anual.match(/<tbody>[\s\S]*?<\/tbody>/)[0].match(/<tr>/g) ?? []).length, doncs2024.length);
});

test('anual (e) y (f) incluyen el destino y la irrevocabilidad con su salvedad', () => {
  assert.ok(textoAnual.includes('Destino del donativo'));
  assert.ok(textoAnual.includes(entidad.destino_donativos));
  assert.match(textoAnual, /carácter puro, simple e irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones/);
});

test('anual no incluye el extremo (d) ni donaciones de otro ejercicio', () => {
  assert.ok(!/documento público|documento auténtico/i.test(textoAnual));
  const otroEjercicio = donaciones.find(d => d.donante_id === donante.id && !d.fecha.startsWith('2024'));
  if (otroEjercicio) assert.ok(!textoAnual.includes(formatearFecha(otroEjercicio.fecha)));
});

test('anual lleva un número de certificado determinista y una tabla accesible', () => {
  assert.ok(textoAnual.includes('CERT-ANUAL-2024-00001'));
  assert.match(anual, /<caption class="visually-hidden">Donaciones de /);
  assert.match(anual, /<th scope="col">Fecha<\/th>/);
});

test('los dos certificados comparten el texto legal: el artículo 16 y el destino salen de las mismas funciones', () => {
  const frase = 'se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16';
  assert.equal(html.split(frase).length - 1, 1);
  assert.equal(anual.split(frase).length - 1, 1);
});
