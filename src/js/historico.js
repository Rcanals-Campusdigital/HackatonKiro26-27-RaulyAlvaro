/**
 * historico.js — Funciones puras sobre las donaciones de un donante por ejercicio (sin DOM).
 */

/**
 * Suma importes en euros sin errores de coma flotante: trabaja en céntimos enteros.
 * @param {number[]} importes
 * @returns {number}
 */
export function sumarImportes(importes) {
  return importes.reduce((suma, importe) => suma + Math.round(importe * 100), 0) / 100;
}

/**
 * Ordena las donaciones por fecha ascendente y, a igualdad de fecha, por identificador.
 * @param {Object[]} donaciones
 * @returns {Object[]} Copia ordenada.
 */
function ordenarPorFecha(donaciones) {
  return donaciones.slice().sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id));
}

/**
 * Devuelve las donaciones de un donante en un año natural, ordenadas por fecha.
 * @param {Object[]} donaciones
 * @param {string} donanteId
 * @param {string|number} ejercicio - Año natural de cuatro cifras.
 * @returns {Object[]}
 */
export function donacionesDelEjercicio(donaciones, donanteId, ejercicio) {
  return ordenarPorFecha(
    donaciones.filter(d => d.donante_id === donanteId && d.fecha.slice(0, 4) === String(ejercicio)),
  );
}

/**
 * Agrupa las donaciones (normalmente las de un donante) por ejercicio.
 * @param {Object[]} donaciones
 * @returns {Array<{ejercicio: string, donaciones: Object[], total: number}>} Del ejercicio más reciente al más antiguo.
 */
export function agruparPorEjercicio(donaciones) {
  const grupos = new Map();
  for (const donacion of donaciones) {
    const ejercicio = donacion.fecha.slice(0, 4);
    grupos.set(ejercicio, [...(grupos.get(ejercicio) ?? []), donacion]);
  }
  return [...grupos]
    .map(([ejercicio, lista]) => ({
      ejercicio,
      donaciones: ordenarPorFecha(lista),
      total: sumarImportes(lista.map(d => d.importe)),
    }))
    .sort((a, b) => b.ejercicio.localeCompare(a.ejercicio));
}
