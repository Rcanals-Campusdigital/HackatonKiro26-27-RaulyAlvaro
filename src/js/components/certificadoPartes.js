/**
 * certificadoPartes.js — Secciones comunes de los certificados (art. 24.3 Ley 49/2002).
 * Solo generan cadenas HTML: no acceden al DOM. El texto legal de cada extremo existe aquí una sola vez.
 */

import { escapar, formatearFecha, formatearDomicilio } from '../format.js';

/** Mensaje cuando la entidad no indica el destino de los donativos (extremo e del art. 24.3). */
export const MENSAJE_SIN_DESTINO = 'La entidad no tiene indicado el destino de los donativos, que el artículo 24.3 de la Ley 49/2002 exige en el certificado.';

const SALVEDAD_REVOCACION = 'sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones';

/**
 * Envuelve el contenido de un certificado con sus acciones (imprimir y volver) y el documento.
 * @param {string} contenido - Cabecera, secciones y pie.
 * @returns {string}
 */
export function marcoCertificado(contenido) {
  return `
    <div class="certificado-wrapper">
      <div class="cert-acciones no-print">
        <button type="button" class="btn btn-primario" id="btn-imprimir">Imprimir / Guardar como PDF</button>
        <a class="btn btn-secundario" href="#/donaciones">Volver a donaciones</a>
      </div>

      <article class="certificado-documento" aria-labelledby="cert-titulo">${contenido}
      </article>
    </div>`;
}

/**
 * Cabecera del certificado.
 * @param {string} titulo
 * @param {string} numero
 * @returns {string}
 */
export function cabeceraCertificado(titulo, numero) {
  return `
        <header class="cert-cabecera">
          <h1 id="cert-titulo">${escapar(titulo)}</h1>
          <p class="cert-numero">Nº ${escapar(numero)}</p>
        </header>`;
}

/**
 * Extremos (a) y (b) de la entidad: identificación y mención expresa del artículo 16.
 * @param {{denominacion: string, nif: string, domicilio: string, regimen_fiscal: string}} entidad
 * @returns {string}
 */
export function seccionEntidad(entidad) {
  return `
        <section class="cert-seccion" aria-labelledby="cert-entidad">
          <h2 id="cert-entidad">Entidad beneficiaria</h2>
          <dl class="cert-campo">
            <dt>Denominación</dt><dd>${escapar(entidad.denominacion)}</dd>
            <dt>NIF</dt><dd class="texto-nif">${escapar(entidad.nif)}</dd>
            <dt>Domicilio</dt><dd>${escapar(entidad.domicilio)}</dd>
          </dl>
          <p class="cert-declaracion">La entidad ${escapar(entidad.denominacion)} se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la ${escapar(entidad.regimen_fiscal)}, y está acogida al régimen fiscal especial previsto en dicha ley.</p>
        </section>`;
}

/**
 * Extremo (a) del donante: identificación completa.
 * @param {{nombre: string, nif: string, domicilio: Object}} donante
 * @returns {string}
 */
export function seccionDonante(donante) {
  return `
        <section class="cert-seccion" aria-labelledby="cert-donante">
          <h2 id="cert-donante">Persona donante</h2>
          <dl class="cert-campo">
            <dt>Nombre o razón social</dt><dd>${escapar(donante.nombre)}</dd>
            <dt>NIF</dt><dd class="texto-nif">${escapar(donante.nif)}</dd>
            <dt>Domicilio fiscal</dt><dd>${escapar(formatearDomicilio(donante.domicilio))}</dd>
          </dl>
        </section>`;
}

/**
 * Extremos (e) y (f): destino del donativo y carácter irrevocable de la donación.
 * @param {{destino_donativos: string}} entidad
 * @param {{plural?: boolean}} [opciones] - Redacta la declaración para varias donaciones.
 * @returns {string}
 */
export function seccionDestino(entidad, { plural = false } = {}) {
  const sujeto = plural ? 'Las donaciones relacionadas, realizadas en dinero, tienen' : 'La presente donación, realizada en dinero, tiene';
  return `
        <section class="cert-seccion" aria-labelledby="cert-destino">
          <h2 id="cert-destino">Destino del donativo</h2>
          <p>Destino que la entidad dará a lo donado en el cumplimiento de su finalidad específica:</p>
          <p>${escapar(entidad.destino_donativos)}</p>
          <p class="cert-declaracion">${sujeto} carácter puro, simple e irrevocable, ${SALVEDAD_REVOCACION}, de conformidad con el artículo 24 de la Ley 49/2002, y a los efectos de la deducción en el Impuesto sobre la Renta de las Personas Físicas o en el Impuesto sobre Sociedades que corresponda.</p>
        </section>`;
}

/**
 * Pie del certificado: fecha de emisión y firma.
 * @param {string} fechaEmision - Formato AAAA-MM-DD.
 * @returns {string}
 */
export function pieCertificado(fechaEmision) {
  return `
        <footer class="cert-firma">
          <p class="cert-firma-bloque">Fecha de emisión: ${escapar(formatearFecha(fechaEmision))}</p>
          <p class="cert-firma-bloque">Firma y sello de la entidad</p>
        </footer>`;
}

/**
 * Mensaje de certificado no disponible, con role="alert".
 * @param {string} mensaje - Texto sin HTML.
 * @returns {string}
 */
export function certificadoNoDisponible(mensaje) {
  return `
    <h1>Certificado no disponible</h1>
    <p class="bloque-error" role="alert">${escapar(mensaje)}</p>
    <a class="btn btn-secundario" href="#/donaciones">Volver a donaciones</a>`;
}
