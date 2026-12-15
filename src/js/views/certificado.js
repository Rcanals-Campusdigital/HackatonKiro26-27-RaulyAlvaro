/**
 * certificado.js — Vista: certificado individual de donación (art. 24 Ley 49/2002).
 */

import { getEntidad, getDonantes, getDonaciones } from '../store.js';
import {
  escapar, formatearFecha, formatearImporte, etiquetaFormaPago, formatearDomicilio,
} from '../format.js';

/**
 * Genera el número de certificado a partir del identificador de la donación.
 * Ej. DON001 con fecha 2024-02-14 → CERT-2024-00001
 * @param {{id: string, fecha: string}} donacion
 * @returns {string}
 */
function numeroCertificado(donacion) {
  const secuencia = donacion.id.replace(/\D/g, '').padStart(5, '0');
  return `CERT-${donacion.fecha.slice(0, 4)}-${secuencia}`;
}

/**
 * Renderiza el certificado de una donación.
 * @param {{params: {id: string}}} contexto
 */
export function renderCertificado({ params }) {
  const raiz = document.getElementById('app-root');
  const donacion = getDonaciones().find(d => d.id === params.id);
  const donante = donacion && getDonantes().find(d => d.id === donacion.donante_id);

  if (!donacion || !donante) {
    raiz.innerHTML = `
      <h1>Certificado no disponible</h1>
      <p class="bloque-error" role="alert">No se ha encontrado la donación o el donante asociado.</p>
      <a class="btn btn-secundario" href="#/donaciones">Volver a donaciones</a>`;
    return;
  }

  const entidad = getEntidad();
  const fechaEmision = formatearFecha(new Date().toISOString().slice(0, 10));

  raiz.innerHTML = `
    <div class="certificado-wrapper">
      <div class="cert-acciones no-print">
        <button type="button" class="btn btn-primario" id="btn-imprimir">Imprimir / Guardar como PDF</button>
        <a class="btn btn-secundario" href="#/donaciones">Volver a donaciones</a>
      </div>

      <article class="certificado-documento" aria-labelledby="cert-titulo">
        <header class="cert-cabecera">
          <h1 id="cert-titulo">Certificado de donación</h1>
          <p class="cert-numero">Nº ${escapar(numeroCertificado(donacion))}</p>
        </header>

        <section class="cert-seccion" aria-labelledby="cert-entidad">
          <h2 id="cert-entidad">Entidad beneficiaria</h2>
          <dl class="cert-campo">
            <dt>Denominación</dt><dd>${escapar(entidad.denominacion)}</dd>
            <dt>NIF</dt><dd class="texto-nif">${escapar(entidad.nif)}</dd>
            <dt>Domicilio</dt><dd>${escapar(entidad.domicilio)}</dd>
          </dl>
          <p class="cert-declaracion">La entidad ${escapar(entidad.denominacion)} está incluida entre las entidades beneficiarias del mecenazgo reguladas en la ${escapar(entidad.regimen_fiscal)}, y se encuentra acogida al régimen fiscal especial previsto en dicha ley.</p>
        </section>

        <section class="cert-seccion" aria-labelledby="cert-donante">
          <h2 id="cert-donante">Persona donante</h2>
          <dl class="cert-campo">
            <dt>Nombre o razón social</dt><dd>${escapar(donante.nombre)}</dd>
            <dt>NIF</dt><dd class="texto-nif">${escapar(donante.nif)}</dd>
            <dt>Domicilio fiscal</dt><dd>${escapar(formatearDomicilio(donante.domicilio))}</dd>
          </dl>
        </section>

        <section class="cert-seccion" aria-labelledby="cert-donacion">
          <h2 id="cert-donacion">Donación</h2>
          <dl class="cert-campo">
            <dt>Fecha de la donación</dt><dd>${escapar(formatearFecha(donacion.fecha))}</dd>
            <dt>Importe</dt><dd class="importe">${escapar(formatearImporte(donacion.importe))}</dd>
            <dt>Forma de pago</dt><dd>${escapar(etiquetaFormaPago(donacion.forma_pago))}</dd>
          </dl>
          <p class="cert-declaracion">La presente donación, realizada en dinero, tiene carácter puro, simple e irrevocable, de conformidad con el artículo 24 de la Ley 49/2002, y a los efectos de la deducción en el Impuesto sobre la Renta de las Personas Físicas o en el Impuesto sobre Sociedades que corresponda.</p>
        </section>

        <footer class="cert-firma">
          <p class="cert-firma-bloque">Fecha de emisión: ${escapar(fechaEmision)}</p>
          <p class="cert-firma-bloque">Firma y sello de la entidad</p>
        </footer>
      </article>
    </div>`;

  document.getElementById('btn-imprimir').addEventListener('click', () => window.print());
}
