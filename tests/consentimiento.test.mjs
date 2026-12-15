/**
 * consentimiento.test.mjs — Texto del registro de confirmación de lectura (node --test).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describirConsentimiento, avisoVersionPolitica } from '../src/js/consentimiento.js';
import { VERSION_POLITICA, VERSION_POLITICA_MIGRADA } from '../src/js/constantes.js';
import { formatearFechaHora } from '../src/js/format.js';

test('un consentimiento migrado muestra solo la fecha y la indica como aproximada', () => {
  const texto = describirConsentimiento({
    aceptado: true, fecha: '2024-01-15T00:00:00.000Z', version_politica: VERSION_POLITICA_MIGRADA,
  });
  assert.equal(
    texto,
    `Leída, política versión ${VERSION_POLITICA_MIGRADA}, el 15 de enero de 2024 (fecha aproximada, registrada antes del control de versiones)`,
  );
  assert.ok(!/\d{1,2}:\d{2}/.test(texto), 'no debe mostrar hora');
});

test('un consentimiento con versión muestra fecha y hora y no la marca como aproximada', () => {
  const fecha = '2024-01-15T10:30:00.000Z';
  const texto = describirConsentimiento({ aceptado: true, fecha, version_politica: '1.0' });
  assert.equal(texto, `Leída, política versión 1.0, el ${formatearFechaHora(fecha)}`);
  assert.ok(!texto.includes('aproximada'));
});

test('un registro sin lectura confirmada lo indica', () => {
  const texto = describirConsentimiento({ aceptado: false, fecha: '2024-01-15T10:30:00.000Z', version_politica: '1.0' });
  assert.ok(texto.startsWith('No confirmada'));
});

test('no hay aviso si el donante aceptó la versión vigente', () => {
  assert.equal(avisoVersionPolitica({ version_politica: VERSION_POLITICA }), null);
});

test('avisa si el donante aceptó una versión distinta de la vigente', () => {
  assert.equal(
    avisoVersionPolitica({ version_politica: '1.0' }, '2.0'),
    'El donante aceptó la versión 1.0; la vigente es 2.0.',
  );
});

test('avisa también con un consentimiento migrado, citando la versión anterior', () => {
  assert.equal(
    avisoVersionPolitica({ version_politica: VERSION_POLITICA_MIGRADA }),
    `El donante aceptó la versión ${VERSION_POLITICA_MIGRADA}; la vigente es ${VERSION_POLITICA}.`,
  );
});