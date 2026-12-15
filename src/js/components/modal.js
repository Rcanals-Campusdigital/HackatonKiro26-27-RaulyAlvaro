/**
 * modal.js — Diálogo modal accesible (role="dialog", foco atrapado, Escape).
 */

const SELECTOR_FOCALIZABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

let fondoActivo = null;
let elementoPrevio = null;

/**
 * Cierra el modal abierto y devuelve el foco al elemento que lo abrió.
 */
export function closeModal() {
  if (!fondoActivo) return;
  document.removeEventListener('keydown', gestionarTeclado);
  fondoActivo.remove();
  fondoActivo = null;
  if (elementoPrevio) elementoPrevio.focus();
  elementoPrevio = null;
}

/**
 * Gestiona Escape y la trampa de foco mientras el modal está abierto.
 * @param {KeyboardEvent} e
 */
function gestionarTeclado(e) {
  if (e.key === 'Escape') {
    closeModal();
    return;
  }
  if (e.key !== 'Tab') return;

  const focalizables = fondoActivo.querySelectorAll(SELECTOR_FOCALIZABLE);
  const primero = focalizables[0];
  const ultimo = focalizables[focalizables.length - 1];

  if (e.shiftKey && document.activeElement === primero) {
    e.preventDefault();
    ultimo.focus();
  } else if (!e.shiftKey && document.activeElement === ultimo) {
    e.preventDefault();
    primero.focus();
  }
}

/**
 * Abre un modal con título y contenido HTML ya saneado.
 * @param {{titulo: string, contenidoHtml: string}} opciones
 */
export function openModal({ titulo, contenidoHtml }) {
  closeModal();
  elementoPrevio = document.activeElement;

  const fondo = document.createElement('div');
  fondo.className = 'modal-fondo';
  fondo.innerHTML = `
    <div class="modal-caja" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <div class="modal-cabecera">
        <h2 id="modal-titulo"></h2>
        <button type="button" class="modal-cerrar" aria-label="Cerrar ventana">&times;</button>
      </div>
      <div class="modal-cuerpo">${contenidoHtml}</div>
    </div>`;
  fondo.querySelector('#modal-titulo').textContent = titulo;

  fondo.querySelector('.modal-cerrar').addEventListener('click', closeModal);
  fondo.addEventListener('click', e => {
    if (e.target === fondo) closeModal();
  });

  document.body.appendChild(fondo);
  fondoActivo = fondo;
  document.addEventListener('keydown', gestionarTeclado);
  fondo.querySelector('.modal-cerrar').focus();
}
