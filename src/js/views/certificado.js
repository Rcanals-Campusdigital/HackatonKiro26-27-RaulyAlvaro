/**
 * certificado.js — Vista: certificado individual de donación (art. 24.3 Ley 49/2002).
 */

import { getEntidad, getDonantes, getDonaciones } from '../store.js';
import {
  escapar, formatearFecha, formatearImporte, etiquetaFormaPago,
} from '../format.js';
import {
  marcoCertificado, cabeceraCertificado, seccionEntidad, seccionDonante, seccionDestino,
  pieCertificado, certificadoNoDisponible, MENSAJE_SIN_DESTINO,
} from '../components/certificadoPartes.js';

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
 * Genera el HTML del certificado de un donativo en dinero. No accede al DOM.
 * Incluye los extremos del art. 24.3 de la Ley 49/2002 que aplican a donativos dinerarios:
 * a) identificación de donante y entidad, b) mención del art. 16, c) fecha e importe,
 * e) destino del donativo y f) carácter irrevocable. El extremo d) solo aplica a donativos no dinerarios.
 * @param {{entidad: Object, donante: Object, donacion: Object, fechaEmision: string}} datos - fechaEmision en formato AAAA-MM-DD.
 * @returns {string}
 */
export function construirCertificado({ entidad, donante, donacion, fechaEmision }) {
  return marcoCertificado(`
${cabeceraCertificado('Certificado de donación', numeroCertificado(donacion))}
${seccionEntidad(entidad)}
${seccionDonante(donante)}

        <section class="cert-seccion" aria-labelledby="cert-donacion">
          <h2 id="cert-donacion">Donación</h2>
          <dl class="cert-campo">
            <dt>Fecha de la donación</dt><dd>${escapar(formatearFecha(donacion.fecha))}</dd>
            <dt>Importe</dt><dd class="importe">${escapar(formatearImporte(donacion.importe))}</dd>
            <dt>Forma de pago</dt><dd>${escapar(etiquetaFormaPago(donacion.forma_pago))}</dd>
          </dl>
        </section>
${seccionDestino(entidad)}
${pieCertificado(fechaEmision)}`);
}

/**
 * Renderiza el certificado de una donación.
 * @param {{params: {id: string}}} contexto
 */
export function renderCertificado({ params }) {
  const raiz = document.getElementById('app-root');
  const donacion = getDonaciones().find(d => d.id === params.id);
  const donante = donacion && getDonantes().find(d => d.id === donacion.donante_id);
  const entidad = getEntidad();

  if (!donacion || !donante) {
    raiz.innerHTML = certificadoNoDisponible('No se ha encontrado la donación o el donante asociado.');
    return;
  }
  if (!entidad.destino_donativos?.trim()) {
    raiz.innerHTML = certificadoNoDisponible(MENSAJE_SIN_DESTINO);
    return;
  }

  raiz.innerHTML = construirCertificado({
    entidad,
    donante,
    donacion,
    fechaEmision: new Date().toISOString().slice(0, 10),
  });
  document.getElementById('btn-imprimir').addEventListener('click', () => window.print());
}
