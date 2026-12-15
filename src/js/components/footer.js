/**
 * footer.js — Pie de página global con enlaces a los textos legales.
 */

import { openModal } from './modal.js';
import { markdownAHtml } from '../markdown.js';
import { getEntidad } from '../store.js';
import { escapar } from '../format.js';

const TEXTOS_LEGALES = {
  'aviso-legal':          { titulo: 'Aviso Legal',             fichero: '../docs/aviso-legal.md' },
  'politica-privacidad':  { titulo: 'Política de Privacidad',  fichero: '../docs/politica-privacidad.md' },
};

/**
 * Carga un texto legal y lo muestra en un modal.
 * @param {string} clave
 */
async function mostrarTextoLegal(clave) {
  const { titulo, fichero } = TEXTOS_LEGALES[clave];
  try {
    const respuesta = await fetch(fichero);
    if (!respuesta.ok) throw new Error(respuesta.statusText);
    openModal({ titulo, contenidoHtml: markdownAHtml(await respuesta.text()) });
  } catch {
    openModal({ titulo, contenidoHtml: '<p>No se ha podido cargar el texto. Inténtalo de nuevo más tarde.</p>' });
  }
}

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
