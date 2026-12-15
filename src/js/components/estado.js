/**
 * estado.js — Anuncio de mensajes de estado en regiones role="status" de la vista.
 */
/** Marcado de la región de estado. Debe estar en el DOM antes de recibir texto. */
export const REGION_ESTADO = '<p id="estado-vista" role="status"></p>';
/** Marcado de la región de avisos informativos persistentes, independiente de la de estado. */
export const REGION_AVISO = '<p id="aviso-vista" role="status"></p>';
/**
 * Escribe un mensaje en una región de estado para que los lectores de pantalla lo anuncien.
 * Se vacía primero y se rellena después para que el cambio se detecte siempre.
 * @param {string} texto
 * @param {{id?: string, clase?: string}} [opciones] - Región destino y clase visual del mensaje.
 */
export function anunciar(texto, { id = 'estado-vista', clase = 'bloque-exito' } = {}) {
  const region = document.getElementById(id);
  region.textContent = '';
  region.classList.remove(clase);
  setTimeout(() => {
    region.textContent = texto;
    region.classList.add(clase);
  }, 50);
}
