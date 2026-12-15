/**
 * nav.js — Barra de navegación principal.
 * El estado activo (aria-current) lo actualiza el router en cada cambio de ruta.
 */

import { getEntidad } from '../store.js';
import { escapar } from '../format.js';

const ENLACES = [
  { ruta: '/',           texto: 'Entidad' },
  { ruta: '/donantes',   texto: 'Donantes' },
  { ruta: '/donaciones', texto: 'Donaciones' },
];

/**
 * Inyecta la navegación en #app-nav.
 */
export function renderNav() {
  const { denominacion } = getEntidad();
  const items = ENLACES
    .map(({ ruta, texto }) => `<li><a href="#${ruta}" data-ruta="${ruta}">${texto}</a></li>`)
    .join('');

  document.getElementById('app-nav').innerHTML = `
    <a class="nav-marca" href="#/">${escapar(denominacion)}</a>
    <ul>${items}</ul>`;
}
