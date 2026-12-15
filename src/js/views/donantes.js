/**
 * donantes.js — Vistas: listado, alta y detalle de donantes.
 */

import { getDonantes, getDonaciones, saveDonante } from '../store.js';
import { navegar } from '../router.js';
import {
  escapar, enmascararNif, formatearFecha, formatearImporte,
  etiquetaFormaPago, formatearDomicilio,
} from '../format.js';

const RE_NIF = /^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z]|[ABCDEFGHJNPQRSUVW]\d{7}[A-Z0-9])$/;
const RE_CP  = /^\d{5}$/;

const CAMPOS = [
  { id: 'nombre',    etiqueta: 'Nombre y apellidos o razón social', obligatorio: 'el nombre y apellidos o la razón social' },
  { id: 'nif',       etiqueta: 'NIF',                               obligatorio: 'el NIF' },
  { id: 'calle',     etiqueta: 'Calle y número',                    obligatorio: 'la calle y el número' },
  { id: 'cp',        etiqueta: 'Código postal',                     obligatorio: 'el código postal' },
  { id: 'municipio', etiqueta: 'Municipio',                         obligatorio: 'el municipio' },
  { id: 'provincia', etiqueta: 'Provincia',                         obligatorio: 'la provincia' },
];

/**
 * Valida los datos del formulario de donante.
 * @param {Object} valores
 * @param {boolean} consentimiento
 * @returns {Object} Mapa campo → mensaje de error (vacío si todo es válido).
 */
function validar(valores, consentimiento) {
  const errores = {};
  for (const { id, obligatorio } of CAMPOS) {
    if (!valores[id]) errores[id] = `Indica ${obligatorio}.`;
  }
  if (valores.nif && !RE_NIF.test(valores.nif)) {
    errores.nif = 'El NIF no tiene un formato válido (ej. 12345678Z o B12345678).';
  }
  if (valores.cp && !RE_CP.test(valores.cp)) {
    errores.cp = 'El código postal debe tener 5 dígitos.';
  }
  if (!consentimiento) {
    errores.consentimiento = 'Debes aceptar el tratamiento de tus datos para continuar.';
  }
  return errores;
}

/**
 * Renderiza el listado de donantes.
 * @param {{aviso: string|null}} contexto
 */
export function renderListadoDonantes({ aviso }) {
  const filas = getDonantes().map(d => `
    <tr>
      <td>${escapar(d.nombre)}</td>
      <td class="texto-nif">${escapar(enmascararNif(d.nif))}</td>
      <td>${escapar(formatearFecha(d.fecha_alta))}</td>
      <td>
        <div class="td-acciones">
          <a class="btn btn-secundario btn-sm" href="#/donantes/${escapar(d.id)}">Ver detalle<span class="visually-hidden"> de ${escapar(d.nombre)}</span></a>
          <a class="btn btn-secundario btn-sm" href="#/donaciones/nueva?donante=${escapar(d.id)}">Nueva donación<span class="visually-hidden"> para ${escapar(d.nombre)}</span></a>
        </div>
      </td>
    </tr>`).join('');

  document.getElementById('app-root').innerHTML = `
    <div class="seccion-cabecera">
      <h1>Donantes</h1>
      <a class="btn btn-primario" href="#/donantes/nuevo">Añadir donante</a>
    </div>
    ${aviso ? `<p class="bloque-exito" role="status">${escapar(aviso)}</p>` : ''}
    <div class="tabla-contenedor">
      <table>
        <caption class="visually-hidden">Listado de donantes</caption>
        <thead><tr><th scope="col">Nombre</th><th scope="col">NIF</th><th scope="col">Fecha de alta</th><th scope="col">Acciones</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
    </div>`;
}

/**
 * Renderiza el formulario de alta de donante.
 */
export function renderFormularioDonante() {
  const grupo = ({ id, etiqueta }, tipoInput = 'text') => `
    <div class="form-grupo">
      <label for="${id}">${etiqueta}<span class="obligatorio" aria-hidden="true">*</span></label>
      <input type="${tipoInput}" id="${id}" name="${id}" required aria-describedby="error-${id}" autocomplete="off">
      <p class="form-error" id="error-${id}"></p>
    </div>`;
  const [nombre, nif, calle, cp, municipio, provincia] = CAMPOS;

  document.getElementById('app-root').innerHTML = `
    <h1>Alta de donante</h1>
    <form id="form-donante" class="tarjeta" novalidate>
      <p>Los campos marcados con <span aria-hidden="true">*</span><span class="visually-hidden">asterisco</span> son obligatorios.</p>
      ${grupo(nombre)}
      ${grupo(nif)}
      ${grupo(calle)}
      <div class="form-fila">
        ${grupo(cp)}
        ${grupo(municipio)}
      </div>
      ${grupo(provincia)}

      <div class="bloque-rgpd" id="info-rgpd">
        <p><strong>Información básica sobre protección de datos</strong></p>
        <p><strong>Responsable:</strong> Fundación Solidaria Esperanza (entidad ficticia).
        <strong>Finalidad:</strong> gestionar las donaciones y emitir certificados fiscales.
        <strong>Base jurídica:</strong> consentimiento y obligación legal (Ley 49/2002).
        <strong>Destinatarios:</strong> no se ceden datos a terceros salvo obligación legal.
        <strong>Derechos:</strong> acceso, rectificación, supresión, oposición, limitación y portabilidad.
        Más información en la Política de Privacidad (texto orientativo).</p>
      </div>

      <div class="form-grupo">
        <div class="form-grupo-inline">
          <input type="checkbox" id="consentimiento" name="consentimiento" required aria-describedby="info-rgpd error-consentimiento">
          <label for="consentimiento">He leído la información sobre protección de datos y consiento el tratamiento de mis datos para las finalidades indicadas.<span class="obligatorio" aria-hidden="true">*</span></label>
        </div>
        <p class="form-error" id="error-consentimiento"></p>
      </div>

      <div class="form-acciones">
        <button type="submit" class="btn btn-primario">Guardar donante</button>
        <a class="btn btn-secundario" href="#/donantes">Cancelar</a>
      </div>
    </form>`;

  const formulario = document.getElementById('form-donante');
  formulario.addEventListener('submit', e => {
    e.preventDefault();
    const valores = Object.fromEntries(
      CAMPOS.map(({ id }) => [id, formulario.elements[id].value.trim()])
    );
    valores.nif = valores.nif.toUpperCase();
    const consentimiento = formulario.elements.consentimiento.checked;

    const errores = validar(valores, consentimiento);
    for (const id of [...CAMPOS.map(c => c.id), 'consentimiento']) {
      const campo = formulario.elements[id];
      const aviso = document.getElementById(`error-${id}`);
      aviso.textContent = errores[id] || '';
      aviso.classList.toggle('visible', Boolean(errores[id]));
      campo.setAttribute('aria-invalid', errores[id] ? 'true' : 'false');
    }

    const primerError = Object.keys(errores)[0];
    if (primerError) {
      formulario.elements[primerError].focus();
      return;
    }

    saveDonante({
      nombre: valores.nombre,
      nif: valores.nif,
      domicilio: {
        calle: valores.calle,
        cp: valores.cp,
        municipio: valores.municipio,
        provincia: valores.provincia,
      },
    });
    navegar('/donantes', 'Donante guardado correctamente.');
  });
}

/**
 * Renderiza el detalle de un donante con sus donaciones.
 * @param {{params: {id: string}}} contexto
 */
export function renderDetalleDonante({ params }) {
  const donante = getDonantes().find(d => d.id === params.id);
  if (!donante) {
    document.getElementById('app-root').innerHTML = `
      <h1>Donante no encontrado</h1>
      <p class="bloque-error" role="alert">No existe ningún donante con el identificador indicado.</p>
      <a class="btn btn-secundario" href="#/donantes">Volver al listado</a>`;
    return;
  }

  const donaciones = getDonaciones().filter(d => d.donante_id === donante.id);
  const filas = donaciones.map(d => `
    <tr>
      <td>${escapar(formatearFecha(d.fecha))}</td>
      <td class="importe">${escapar(formatearImporte(d.importe))}</td>
      <td>${escapar(etiquetaFormaPago(d.forma_pago))}</td>
      <td><a class="btn btn-secundario btn-sm" href="#/certificado/${escapar(d.id)}">Ver certificado<span class="visually-hidden"> de la donación del ${escapar(formatearFecha(d.fecha))}</span></a></td>
    </tr>`).join('');

  document.getElementById('app-root').innerHTML = `
    <div class="seccion-cabecera">
      <h1>${escapar(donante.nombre)}</h1>
      <a class="btn btn-primario" href="#/donaciones/nueva?donante=${escapar(donante.id)}">Nueva donación para este donante</a>
    </div>
    <section class="tarjeta" aria-labelledby="titulo-datos">
      <h2 id="titulo-datos">Datos fiscales</h2>
      <dl class="cert-campo">
        <dt>NIF</dt><dd class="texto-nif">${escapar(donante.nif)}</dd>
        <dt>Domicilio fiscal</dt><dd>${escapar(formatearDomicilio(donante.domicilio))}</dd>
        <dt>Fecha de alta</dt><dd>${escapar(formatearFecha(donante.fecha_alta))}</dd>
      </dl>
    </section>
    <section aria-labelledby="titulo-donaciones">
      <h2 id="titulo-donaciones">Donaciones</h2>
      ${donaciones.length === 0
        ? '<p class="vacio">Este donante todavía no tiene donaciones registradas.</p>'
        : `<div class="tabla-contenedor">
            <table>
              <caption class="visually-hidden">Donaciones de ${escapar(donante.nombre)}</caption>
              <thead><tr><th scope="col">Fecha</th><th scope="col">Importe</th><th scope="col">Forma de pago</th><th scope="col">Certificado</th></tr></thead>
              <tbody>${filas}</tbody>
            </table>
          </div>`}
    </section>
    <a class="btn btn-secundario" href="#/donantes">Volver al listado</a>`;
}
