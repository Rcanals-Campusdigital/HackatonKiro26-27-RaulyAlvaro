/**
 * estado.js — Anuncio de mensajes de estado en la región role="status" de la vista.
 */

/** Marcado de la región de estado. Debe estar en el DOM antes de recibir texto. */
export const REGION_ESTADO = '<p id="estado-vista" role="status"></p>';

/**
 * Escribe un mensaje en la región de estado para que los lectores de pantalla lo anuncien.
 * Se vacía primero y se rellena después para que el cambio se detecte siempre.
 * @param {string} texto
 */
export function anunciar(texto) {
  const region = document.getElementById('estado-vista');
  region.textContent = '';
  region.classList.remove('bloque-exito');
  setTimeout(() => {
    region.textContent = texto;
    region.classList.add('bloque-exito');
  }, 50);
}
