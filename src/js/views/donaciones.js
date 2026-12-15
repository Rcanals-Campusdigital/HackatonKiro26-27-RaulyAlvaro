/**
 * donaciones.js — Vistas: historial y registro de donaciones.
 */

import { getDonantes, getDonaciones, saveDonacion } from '../store.js';
import { navegar } from '../router.js';
import { REGION_ESTADO, anunciar } from '../components/estado.js';
import {
  escapar, enmascararNif, formatearFecha, formatearImporte, etiquetaFormaPago, listarFormasPago,
} from '../format.js';

const CAMPOS = ['donante_id', 'fecha', 'importe', 'forma_pago'];

/**
 * Devuelve la fecha de hoy en formato AAAA-MM-DD (hora local).
 * @returns {string}
 */
function hoyIso() {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

/**
 * Valida los datos del formulario de donación.
 * @param {Object} valores
 * @returns {Object} Mapa campo → mensaje de error (vacío si todo es válido).
 */
function validar(valores) {
  const errores = {};
  if (!valores.donante_id) errores.donante_id = 'Selecciona un donante.';
  if (!valores.fecha) {
    errores.fecha = 'Indica la fecha de la donación.';
  } else if (valores.fecha > hoyIso()) {
    errores.fecha = 'La fecha no puede ser posterior a hoy.';
  }
  const importe = Number(valores.importe);
  if (!valores.importe || Number.isNaN(importe) || importe <= 0) {
    errores.importe = 'Indica un importe mayor que 0.';
  }
  if (!valores.forma_pago) errores.forma_pago = 'Selecciona la forma de pago.';
  return errores;
}

/**
 * Renderiza el historial de donaciones.
 * @param {{aviso: string|null}} contexto
 */
export function renderHistorialDonaciones({ aviso }) {
  const donantes = new Map(getDonantes().map(d => [d.id, d]));
  const filas = getDonaciones()
    .slice()
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .map(d => {
      const nombre = donantes.get(d.donante_id)?.nombre ?? 'Donante desconocido';
      return `
        <tr>
          <td>${escapar(nombre)}</td>
          <td>${escapar(formatearFecha(d.fecha))}</td>
          <td class="importe">${escapar(formatearImporte(d.importe))}</td>
          <td>${escapar(etiquetaFormaPago(d.forma_pago))}</td>
          <td><a class="btn btn-secundario btn-sm" href="#/certificado/${escapar(d.id)}">Ver certificado<span class="visually-hidden"> de ${escapar(nombre)} del ${escapar(formatearFecha(d.fecha))}</span></a></td>
        </tr>`;
    }).join('');

  document.getElementById('app-root').innerHTML = `
    <div class="seccion-cabecera">
      <h1>Donaciones</h1>
      <a class="btn btn-primario" href="#/donaciones/nueva">Registrar donación</a>
    </div>
    ${REGION_ESTADO}
    <div class="tabla-contenedor">
      <table>
        <caption class="visually-hidden">Historial de donaciones</caption>
        <thead><tr><th scope="col">Donante</th><th scope="col">Fecha</th><th scope="col">Importe</th><th scope="col">Forma de pago</th><th scope="col">Certificado</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
    </div>`;
  if (aviso) anunciar(aviso);
}

/**
 * Renderiza el formulario de nueva donación.
 * @param {{query: {donante?: string}}} contexto
 */
export function renderFormularioDonacion({ query }) {
  const opcionesDonante = getDonantes()
    .filter(d => !d.tratamiento_limitado)
    .map(d => `<option value="${escapar(d.id)}"${d.id === query.donante ? ' selected' : ''}>${escapar(d.nombre)} (${escapar(enmascararNif(d.nif))})</option>`)
    .join('');
  const opcionesPago = listarFormasPago()
    .map(([clave, etiqueta]) => `<option value="${clave}">${etiqueta}</option>`)
    .join('');

  document.getElementById('app-root').innerHTML = `
    <h1>Registrar donación</h1>
    <form id="form-donacion" class="tarjeta" novalidate>
      <p>Los campos marcados con <span aria-hidden="true">*</span><span class="visually-hidden">asterisco</span> son obligatorios.</p>
      <div class="form-grupo">
        <label for="donante_id">Donante<span class="obligatorio" aria-hidden="true">*</span></label>
        <select id="donante_id" name="donante_id" required aria-describedby="error-donante_id error-guardado">
          <option value="">Selecciona un donante</option>
          ${opcionesDonante}
        </select>
        <p class="form-error" id="error-donante_id"></p>
      </div>
      <div class="form-grupo">
        <label for="fecha">Fecha de la donación<span class="obligatorio" aria-hidden="true">*</span></label>
        <input type="date" id="fecha" name="fecha" max="${hoyIso()}" required aria-describedby="error-fecha">
        <p class="form-error" id="error-fecha"></p>
      </div>
      <div class="form-grupo">
        <label for="importe">Importe (€)<span class="obligatorio" aria-hidden="true">*</span></label>
        <input type="number" id="importe" name="importe" min="0.01" step="0.01" inputmode="decimal" required aria-describedby="error-importe">
        <p class="form-error" id="error-importe"></p>
      </div>
      <div class="form-grupo">
        <label for="forma_pago">Forma de pago<span class="obligatorio" aria-hidden="true">*</span></label>
        <select id="forma_pago" name="forma_pago" required aria-describedby="error-forma_pago">
          <option value="">Selecciona la forma de pago</option>
          ${opcionesPago}
        </select>
        <p class="form-error" id="error-forma_pago"></p>
      </div>
      <p class="form-error" id="error-guardado" role="alert"></p>
      <div class="form-acciones">
        <button type="submit" class="btn btn-primario">Guardar donación</button>
        <a class="btn btn-secundario" href="#/donaciones">Cancelar</a>
      </div>
    </form>`;

  const formulario = document.getElementById('form-donacion');
  formulario.addEventListener('submit', e => {
    e.preventDefault();
    const valores = Object.fromEntries(
      CAMPOS.map(id => [id, formulario.elements[id].value.trim()])
    );

    const errorGuardado = document.getElementById('error-guardado');
    errorGuardado.textContent = '';
    errorGuardado.classList.remove('visible');

    const errores = validar(valores);
    for (const id of CAMPOS) {
      const aviso = document.getElementById(`error-${id}`);
      aviso.textContent = errores[id] || '';
      aviso.classList.toggle('visible', Boolean(errores[id]));
      formulario.elements[id].setAttribute('aria-invalid', errores[id] ? 'true' : 'false');
    }

    const primerError = Object.keys(errores)[0];
    if (primerError) {
      formulario.elements[primerError].focus();
      return;
    }

    if (!saveDonacion(valores)) {
      errorGuardado.textContent = 'No se ha podido registrar la donación: el donante no existe o tiene el tratamiento de sus datos limitado.';
      errorGuardado.classList.add('visible');
      formulario.elements.donante_id.setAttribute('aria-invalid', 'true');
      formulario.elements.donante_id.focus();
      return;
    }
    navegar('/donaciones', 'Donación registrada correctamente.');
  });
}
