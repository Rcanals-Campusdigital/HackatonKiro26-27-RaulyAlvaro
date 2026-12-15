/**
 * datos.test.mjs — Coherencia entre los datos de demo y los textos legales (node --test tests/).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = ruta => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');

test('el aviso legal contiene literalmente la inscripción registral de entidad.json', () => {
  const { inscripcion_registro: inscripcion } = JSON.parse(leer('data/entidad.json'));
  const sinMarca = inscripcion.replace(/\s*\(ficticio\)$/, '');
  assert.ok(sinMarca.length > 0);
  assert.ok(leer('docs/aviso-legal.md').includes(sinMarca));
});

test('los donantes de demo usan el objeto de consentimiento y NIF ficticios', () => {
  const donantes = JSON.parse(leer('data/donantes.json'));
  assert.ok(donantes.length >= 5);
  for (const d of donantes) {
    assert.equal(typeof d.consentimiento_rgpd, 'object');
    assert.equal(d.consentimiento_rgpd.aceptado, true);
    assert.match(d.consentimiento_rgpd.fecha, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    assert.equal(typeof d.consentimiento_rgpd.version_politica, 'string');
    assert.match(d.nif, /^(0{4}\d{4}[A-Z]|[A-Z]0{4}\d{4})$/);
  }
});

test('la política de privacidad toma la versión del marcador y no repite el literal', () => {
  const politica = leer('docs/politica-privacidad.md');
  assert.ok(politica.includes('{{VERSION_POLITICA}}'));
  assert.ok(!/[Vv]ersión de la política: \d/.test(politica));
});

test('los textos legales conservan el aviso de texto orientativo', () => {
  for (const ruta of ['docs/politica-privacidad.md', 'docs/aviso-legal.md']) {
    assert.match(leer(ruta), /Texto orientativo/);
  }
});
test('la entidad de demo indica el destino de los donativos exigido por el art. 24.3.e de la Ley 49/2002', () => {
  const { destino_donativos: destino } = JSON.parse(leer('data/entidad.json'));
  assert.equal(typeof destino, 'string');
  assert.ok(destino.trim().length > 0);
});

test('la política cita la orden que aprueba el modelo 182 y el art. 24.2 de la Ley 49/2002', () => {
  const politica = leer('docs/politica-privacidad.md');
  assert.ok(politica.includes('Orden EHA/3021/2007, de 11 de octubre'));
  assert.ok(politica.includes('art. 24.2 de la Ley 49/2002'));
});
