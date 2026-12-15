/**
 * consentimiento.js — Funciones puras sobre el registro de confirmación de lectura (sin DOM).
 */

import { VERSION_POLITICA, VERSION_POLITICA_MIGRADA } from './constantes.js';
import { formatearFecha, formatearFechaHora } from './format.js';

/**
 * Describe el registro de confirmación de lectura de un donante.
 * Los registros migrados solo conservan una fecha aproximada (sin hora real), y así se indica.
 * @param {{aceptado: boolean, fecha: string, version_politica: string}} consentimiento
 * @returns {string} Texto sin escapar.
 */
export function describirConsentimiento({ aceptado, fecha, version_politica: version }) {
  const estado = aceptado ? 'Leída' : 'No confirmada';
  const momento = version === VERSION_POLITICA_MIGRADA
    ? `${formatearFecha(fecha.slice(0, 10))} (fecha aproximada, registrada antes del control de versiones)`
    : formatearFechaHora(fecha);
  return `${estado}, política versión ${version}, el ${momento}`;
}

/**
 * Indica si el donante aceptó una versión de la política distinta de la vigente.
 * Es solo informativo: no implica ningún flujo de nueva aceptación.
 * @param {{version_politica: string}} consentimiento
 * @param {string} [vigente] - Versión vigente de la política.
 * @returns {string|null} Texto del aviso sin escapar, o null si la versión coincide.
 */
export function avisoVersionPolitica({ version_politica: aceptada }, vigente = VERSION_POLITICA) {
  return aceptada === vigente ? null : `El donante aceptó la versión ${aceptada}; la vigente es ${vigente}.`;
}