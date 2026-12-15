/**
 * certificadoAnual.js — Vista: certificado anual de un donante en un ejercicio (art. 24.3 Ley 49/2002).
 */

import { getEntidad, getDonantes, getDonaciones } from '../store.js';
import { escapar, formatearFecha, formatearImporte, etiquetaFormaPago } from '../format.js';
import { donacionesDelEjercicio, sumarImportes } from '../historico.js';
import {
  marcoCertificado, cabeceraCertificado, seccionEntidad, seccionDonante, seccionDestino,
  pieCertificado, certificadoNoDisponible, MENSAJE_SIN_DESTINO,
} from '../components/certificadoPartes.js';

const RE_EJERCICIO = /^\d{4}$/;

/**
 * Genera el número del certificado anual.
 * Ej. donante D001 y ejercicio 2024 → CERT-ANUAL-2024-00001
 * @param {string} donanteId
 * @param {string} ejercicio
 * @returns {string}
 */
function numeroCertificadoAnual(donanteId, ejercicio) {
  return `CERT-ANUAL-${ejercicio}-${donanteId.replace(/\D/g, '').padStart(5, '0')}`;
}

/**
 * Genera el HTML del certificado anual de un donante. No accede al DOM.
 * Incluye los mismos extremos del art. 24.3 que el certificado individual, con la relación de donaciones del ejercicio.
 * @param {{entidad: Object, donante: Object, donaciones: Object[], ejercicio: string, fechaEmision: string}} datos
 * @returns {string}
 */
export function construirCertificadoAnual({ entidad, donante, donaciones, ejercicio, fechaEmision }) {
  const filas = donaciones.map(d => `
              <tr>
                <td>${escapar(formatearFecha(d.fecha))}</td>
                <td class="importe">${escapar(formatearImporte(d.importe))}</td>
                <td>${escapar(etiquetaFormaPago(d.forma_pago))}</td>
              </tr>`).join('');
  const total = sumarImportes(donaciones.map(d => d.importe));

  return marcoCertificado(`
${cabeceraCertificado(`Certificado anual de donaciones ${ejercicio}`, numeroCertificadoAnual(donante.id, ejercicio))}
${seccionEntidad(entidad)}
${seccionDonante(donante)}

        <section class="cert-seccion" aria-labelledby="cert-donaciones">
          <h2 id="cert-donaciones">Donaciones del ejercicio ${escapar(ejercicio)}</h2>
          <div class="tabla-contenedor" role="region" aria-label="Donaciones del ejercicio ${escapar(ejercicio)}" tabindex="0">
            <table class="cert-tabla">
              <caption class="visually-hidden">Donaciones de ${escapar(donante.nombre)} en ${escapar(ejercicio)}</caption>
              <thead><tr><th scope="col">Fecha</th><th scope="col">Importe</th><th scope="col">Forma de pago</th></tr></thead>
              <tbody>${filas}
              </tbody>
              <tfoot><tr><th scope="row">Total del ejercicio</th><td class="importe" colspan="2">${escapar(formatearImporte(total))}</td></tr></tfoot>
            </table>
          </div>
        </section>
${seccionDestino(entidad, { plural: true })}
${pieCertificado(fechaEmision)}`);
}

/**
 * Renderiza el certificado anual de un donante.
 * @param {{params: {donanteId: string, ejercicio: string}}} contexto
 */
export function renderCertificadoAnual({ params }) {
  const raiz = document.getElementById('app-root');
  const donante = getDonantes().find(d => d.id === params.donanteId);
  const entidad = getEntidad();

  if (!donante || !RE_EJERCICIO.test(params.ejercicio)) {
    raiz.innerHTML = certificadoNoDisponible('No se ha encontrado el donante o el ejercicio indicado no es un año de cuatro cifras.');
    return;
  }
  const donaciones = donacionesDelEjercicio(getDonaciones(), donante.id, params.ejercicio);
  if (donaciones.length === 0) {
    raiz.innerHTML = certificadoNoDisponible(`${donante.nombre} no tiene donaciones registradas en el ejercicio ${params.ejercicio}.`);
    return;
  }
  if (!entidad.destino_donativos?.trim()) {
    raiz.innerHTML = certificadoNoDisponible(MENSAJE_SIN_DESTINO);
    return;
  }

  raiz.innerHTML = construirCertificadoAnual({
    entidad,
    donante,
    donaciones,
    ejercicio: params.ejercicio,
    fechaEmision: new Date().toISOString().slice(0, 10),
  });
  document.getElementById('btn-imprimir').addEventListener('click', () => window.print());
}
