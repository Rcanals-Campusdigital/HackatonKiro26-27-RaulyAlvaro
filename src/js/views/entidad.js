/**
 * entidad.js — Vista: ficha de la entidad.
 */

import { getEntidad } from '../store.js';
import { escapar } from '../format.js';

/**
 * Renderiza la ficha de la entidad en #app-root.
 */
export function renderEntidad() {
  const e = getEntidad();

  document.getElementById('app-root').innerHTML = `
    <h1>Ficha de la entidad</h1>
    <section class="tarjeta" aria-labelledby="entidad-nombre">
      <h2 id="entidad-nombre">${escapar(e.denominacion)}</h2>
      <dl class="cert-campo">
        <dt>NIF</dt><dd class="texto-nif">${escapar(e.nif)}</dd>
        <dt>Domicilio</dt><dd>${escapar(e.domicilio)}</dd>
        <dt>Registro</dt><dd>${escapar(e.inscripcion_registro)}</dd>
      </dl>
      <h3>Régimen fiscal</h3>
      <p class="bloque-destacado">Entidad acogida al régimen fiscal de mecenazgo previsto en la ${escapar(e.regimen_fiscal)}.</p>
    </section>`;
}
