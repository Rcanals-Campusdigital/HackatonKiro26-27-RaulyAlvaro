/**
 * footer.js — Pie de página global con enlaces a los textos legales.
 */

import { mostrarTextoLegal } from './legal.js';
import { getEntidad } from '../store.js';
import { escapar } from '../format.js';

/**
 * Inyecta el pie de página en #app-footer.
 */
export function renderFooter() {
  const footer = document.getElementById('app-footer');
  footer.innerHTML = `
    <div class="footer-interior">
      <p>&copy; ${new Date().getFullYear()} ${escapar(getEntidad().denominacion)} · Prototipo con datos ficticios</p>
      <nav class="footer-enlaces" aria-label="Información legal">
        <a href="#" data-legal="aviso-legal">Aviso Legal</a>
        <a href="#" data-legal="politica-privacidad">Política de Privacidad</a>
      </nav>
      <p class="footer-aviso">Los textos legales son orientativos y no constituyen asesoramiento jurídico.</p>
    </div>`;

  footer.querySelectorAll('[data-legal]').forEach(enlace => {
    enlace.addEventListener('click', e => {
      e.preventDefault();
      mostrarTextoLegal(enlace.dataset.legal);
    });
  });
}
