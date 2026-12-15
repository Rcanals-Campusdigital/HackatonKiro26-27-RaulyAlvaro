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
 * Con rol 'alertdialog' el contenido se asocia como descripción del diálogo.
 * @param {{titulo: string, contenidoHtml: string, rol?: 'dialog'|'alertdialog', focoInicial?: string}} opciones
 *   focoInicial: selector (dentro del modal) del elemento que recibe el foco al abrir.
 */
export function openModal({ titulo, contenidoHtml, rol = 'dialog', focoInicial = '.modal-cerrar' }) {
  closeModal();
  elementoPrevio = document.activeElement;

  const fondo = document.createElement('div');
  fondo.className = 'modal-fondo';
  fondo.innerHTML = `
    <div class="modal-caja" role="${rol}" aria-modal="true" aria-labelledby="modal-titulo"${rol === 'alertdialog' ? ' aria-describedby="modal-cuerpo"' : ''}>
      <div class="modal-cabecera">
        <h2 id="modal-titulo"></h2>
        <button type="button" class="modal-cerrar" aria-label="Cerrar ventana">&times;</button>
      </div>
      <div class="modal-cuerpo" id="modal-cuerpo" tabindex="0">${contenidoHtml}</div>
    </div>`;
  fondo.querySelector('#modal-titulo').textContent = titulo;

  fondo.querySelector('.modal-cerrar').addEventListener('click', closeModal);
  fondo.addEventListener('click', e => {
    if (e.target === fondo) closeModal();
  });

  document.body.appendChild(fondo);
  fondoActivo = fondo;
  document.addEventListener('keydown', gestionarTeclado);
  fondo.querySelector(focoInicial).focus();
}
