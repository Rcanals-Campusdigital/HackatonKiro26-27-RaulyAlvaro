/**
 * donantes.js — Vistas: listado, alta, edición y detalle de donantes.
 */
import { getDonantes, getDonaciones, saveDonante, updateDonante, suprimirDonante } from '../store.js';
import { navegar } from '../router.js';
import { mostrarTextoLegal } from '../components/legal.js';
import { openModal, closeModal } from '../components/modal.js';
import { REGION_ESTADO, REGION_AVISO, anunciar } from '../components/estado.js';
import { describirConsentimiento, avisoVersionPolitica } from '../consentimiento.js';
import { agruparPorEjercicio } from '../historico.js';
import {
  escapar, enmascararNif, formatearFecha, formatearFechaHora, formatearImporte,
  etiquetaFormaPago, formatearDomicilio,
} from '../format.js';

const RE_NIF = /^(\d{8}[A-Z]|[XYZ]\d{7}[A-Z]|[ABCDEFGHJNPQRSUVW]\d{7}[A-Z0-9])$/;
const RE_CP  = /^\d{5}$/;

/** NIF real del donante en edición. Solo vive aquí mientras el campo del formulario está enmascarado. */
let nifEnEdicion = '';

const CAMPOS = [
  { id: 'nombre',    etiqueta: 'Nombre y apellidos o razón social', obligatorio: 'el nombre y apellidos o la razón social' },
  { id: 'nif',       etiqueta: 'NIF',                               obligatorio: 'el NIF' },
  { id: 'calle',     etiqueta: 'Calle y número',                    obligatorio: 'la calle y el número' },
  { id: 'cp',        etiqueta: 'Código postal',                     obligatorio: 'el código postal' },
  { id: 'municipio', etiqueta: 'Municipio',                         obligatorio: 'el municipio' },
  { id: 'provincia', etiqueta: 'Provincia',                         obligatorio: 'la provincia' },
];

/**
 * Valida los datos personales del formulario de donante.
 * @param {Object} valores
 * @returns {Object} Mapa campo → mensaje de error (vacío si todo es válido).
 */
function validar(valores) {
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
  return errores;
}

/**
 * Convierte los valores del formulario en los datos personales del donante.
 * @param {Object} valores
 * @returns {{nombre: string, nif: string, domicilio: Object}}
 */
function datosDonante(valores) {
  return {
    nombre: valores.nombre,
    nif: valores.nif,
    domicilio: {
      calle: valores.calle,
      cp: valores.cp,
      municipio: valores.municipio,
      provincia: valores.provincia,
    },
  };
}

/**
 * Genera el HTML de un campo de texto con su etiqueta y su mensaje de error.
 * @param {{id: string, etiqueta: string}} campo
 * @param {Object} valores - Valores iniciales por id de campo.
 * @param {{soloLectura?: boolean}} [opciones]
 * @returns {string}
 */
function campoTexto({ id, etiqueta }, valores, { soloLectura = false } = {}) {
  return `
    <div class="form-grupo">
      <label for="${id}">${etiqueta}<span class="obligatorio" aria-hidden="true">*</span></label>
      <input type="text" id="${id}" name="${id}" value="${escapar(valores[id] ?? '')}"${soloLectura ? ' readonly' : ''} required aria-describedby="error-${id}" autocomplete="off">
      <p class="form-error" id="error-${id}"></p>
    </div>`;
}

/**
 * Genera el campo NIF de solo lectura con el valor enmascarado y el botón para mostrarlo.
 * El NIF real no se escribe en el HTML.
 * @param {string} nif
 * @returns {string}
 */
function campoNifOculto(nif) {
  return `
    ${campoTexto(CAMPOS[1], { nif: enmascararNif(nif) }, { soloLectura: true })}
    <div class="form-grupo">
      <button type="button" class="btn btn-secundario" id="alternar-nif" aria-pressed="false">Mostrar NIF</button>
    </div>`;
}

/**
 * Genera el HTML de los campos personales del donante (comunes al alta y la edición).
 * Con nifOculto, el NIF aparece enmascarado y de solo lectura hasta pulsar "Mostrar NIF".
 * @param {Object} [valores] - Valores iniciales por id de campo.
 * @param {{nifOculto?: boolean}} [opciones]
 * @returns {string}
 */
function camposDonante(valores = {}, { nifOculto = false } = {}) {
  const [nombre, nif, calle, cp, municipio, provincia] = CAMPOS;
  return `
      <p>Los campos marcados con <span aria-hidden="true">*</span><span class="visually-hidden">asterisco</span> son obligatorios.</p>
      ${campoTexto(nombre, valores)}
      ${nifOculto ? campoNifOculto(valores.nif) : campoTexto(nif, valores)}
      ${campoTexto(calle, valores)}
      <div class="form-fila">
        ${campoTexto(cp, valores)}
        ${campoTexto(municipio, valores)}
      </div>
      ${campoTexto(provincia, valores)}`;
}

/**
 * Conecta el envío del formulario con la validación compartida entre alta y edición.
 * @param {HTMLFormElement} formulario
 * @param {Object} opciones
 * @param {boolean} opciones.conConfirmacionLectura
 * @param {function(): (string|null)} [opciones.obtenerNif] - Devuelve el NIF real si el campo está enmascarado, o null si se usa el valor del campo.
 * @param {function(Object): void} [opciones.alFallar] - Se ejecuta con los errores antes de llevar el foco al primero.
 * @param {function(Object): void} opciones.alValidar
 */
function gestionarEnvio(formulario, { conConfirmacionLectura, obtenerNif, alFallar, alValidar }) {
  formulario.addEventListener('submit', e => {
    e.preventDefault();
    const ids = CAMPOS.map(c => c.id).filter(id => formulario.elements[id]);
    const valores = Object.fromEntries(ids.map(id => [id, formulario.elements[id].value.trim()]));
    valores.nif = (obtenerNif?.() ?? valores.nif).toUpperCase();
    const errores = validar(valores);
    if (conConfirmacionLectura) {
      ids.push('consentimiento');
      if (!formulario.elements.consentimiento.checked) {
        errores.consentimiento = 'Debes confirmar que has leído la información sobre protección de datos para continuar.';
      }
    }
    for (const id of ids) {
      const campo = formulario.elements[id];
      const aviso = document.getElementById(`error-${id}`);
      aviso.textContent = errores[id] || '';
      aviso.classList.toggle('visible', Boolean(errores[id]));
      campo.setAttribute('aria-invalid', errores[id] ? 'true' : 'false');
    }
    const primerError = ids.find(id => errores[id]);
    if (primerError) {
      alFallar?.(errores);
      formulario.elements[primerError].focus();
      return;
    }
    alValidar(valores);
  });
}

/**
 * Muestra el mensaje de donante inexistente.
 */
function renderNoEncontrado() {
  document.getElementById('app-root').innerHTML = `
    <h1>Donante no encontrado</h1>
    <p class="bloque-error" role="alert">No existe ningún donante con el identificador indicado.</p>
    <a class="btn btn-secundario" href="#/donantes">Volver al listado</a>`;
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
    ${REGION_ESTADO}
    <div class="tabla-contenedor">
      <table>
        <caption class="visually-hidden">Listado de donantes</caption>
        <thead><tr><th scope="col">Nombre</th><th scope="col">NIF</th><th scope="col">Fecha de alta</th><th scope="col">Acciones</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
    </div>`;
  if (aviso) anunciar(aviso);
}

/**
 * Renderiza el formulario de alta de donante.
 */
export function renderFormularioDonante() {
  document.getElementById('app-root').innerHTML = `
    <h1>Alta de donante</h1>
    <form id="form-donante" class="tarjeta" novalidate>
      ${camposDonante()}
      <div class="bloque-rgpd" id="info-rgpd">
        <p><strong>Información básica sobre protección de datos</strong></p>
        <p><strong>Responsable:</strong> Fundación Solidaria Esperanza (entidad ficticia).
        <strong>Finalidad:</strong> gestionar las donaciones y emitir certificados fiscales.
        <strong>Base jurídica:</strong> ejecución de la relación jurídica de donación y obligación legal (art. 6.1.b y 6.1.c RGPD; Ley 49/2002 y normativa tributaria y contable).
        No se solicita consentimiento: solo se necesitaría para comunicaciones opcionales y esta aplicación no envía ninguna.
        <strong>Procedencia:</strong> los datos los facilitas tú.
        <strong>Destinatarios:</strong> la Agencia Tributaria (AEAT), por obligación legal (certificados y modelo 182). No se ceden datos a otros terceros.
        <strong>Derechos:</strong> acceso, rectificación, supresión, oposición, limitación y portabilidad.
        Más información en la <a href="#" data-legal="politica-privacidad">Política de Privacidad<span class="visually-hidden"> (se abre en una ventana modal)</span></a> (texto orientativo, no asesoramiento jurídico).</p>
      </div>
      <div class="form-grupo">
        <div class="form-grupo-inline">
          <input type="checkbox" id="consentimiento" name="consentimiento" required aria-describedby="info-rgpd error-consentimiento">
          <label for="consentimiento">He leído la información sobre protección de datos.<span class="obligatorio" aria-hidden="true">*</span></label>
        </div>
        <p class="form-error" id="error-consentimiento"></p>
      </div>
      <div class="form-acciones">
        <button type="submit" class="btn btn-primario">Guardar donante</button>
        <a class="btn btn-secundario" href="#/donantes">Cancelar</a>
      </div>
    </form>`;

  const formulario = document.getElementById('form-donante');
  formulario.querySelector('[data-legal]').addEventListener('click', e => {
    e.preventDefault();
    mostrarTextoLegal(e.currentTarget.dataset.legal);
  });
  gestionarEnvio(formulario, {
    conConfirmacionLectura: true,
    alValidar: valores => {
      saveDonante(datosDonante(valores));
      navegar('/donantes', 'Donante guardado correctamente.');
    },
  });
}

/**
 * Renderiza el formulario de rectificación de datos de un donante.
 * @param {{params: {id: string}}} contexto
 */
export function renderEditarDonante({ params }) {
  const donante = getDonantes().find(d => d.id === params.id);
  if (!donante) {
    renderNoEncontrado();
    return;
  }
  if (donante.tratamiento_limitado) {
    document.getElementById('app-root').innerHTML = `
      <h1>Editar donante</h1>
      <p class="bloque-error" role="alert">El tratamiento de los datos de este donante está limitado, por lo que no se pueden modificar.</p>
      <a class="btn btn-secundario" href="#/donantes/${escapar(donante.id)}">Volver al detalle</a>`;
    return;
  }
  nifEnEdicion = donante.nif;
  document.getElementById('app-root').innerHTML = `
    <h1>Editar donante</h1>
    ${REGION_ESTADO}
    <form id="form-donante" class="tarjeta" novalidate>
      ${camposDonante({ nombre: donante.nombre, nif: donante.nif, ...donante.domicilio }, { nifOculto: true })}
      <div class="form-acciones">
        <button type="submit" class="btn btn-primario">Guardar cambios</button>
        <a class="btn btn-secundario" href="#/donantes/${escapar(donante.id)}">Cancelar</a>
      </div>
    </form>`;

  const formulario = document.getElementById('form-donante');
  const campoNif = formulario.elements.nif;
  const botonNif = document.getElementById('alternar-nif');
  const nifVisible = () => botonNif.getAttribute('aria-pressed') === 'true';

  /**
   * Muestra el NIF completo y editable, o lo vuelve a enmascarar conservando lo escrito.
   * @param {boolean} visible
   */
  function fijarVisibilidadNif(visible) {
    if (visible === nifVisible()) return;
    if (visible) {
      campoNif.value = nifEnEdicion;
    } else {
      nifEnEdicion = campoNif.value.trim().toUpperCase();
      campoNif.value = enmascararNif(nifEnEdicion);
    }
    campoNif.readOnly = !visible;
    botonNif.setAttribute('aria-pressed', String(visible));
    anunciar(visible ? 'NIF visible.' : 'NIF oculto.');
  }

  botonNif.addEventListener('click', () => fijarVisibilidadNif(!nifVisible()));
  gestionarEnvio(formulario, {
    conConfirmacionLectura: false,
    obtenerNif: () => (nifVisible() ? null : nifEnEdicion),
    alFallar: errores => {
      if (errores.nif) fijarVisibilidadNif(true);
    },
    alValidar: valores => {
      updateDonante(donante.id, datosDonante(valores));
      navegar(`/donantes/${donante.id}`, 'Datos del donante actualizados correctamente.');
    },
  });
}

/**
 * Descarga un JSON con los datos personales y las donaciones del donante.
 * @param {Object} donante
 * @param {Array} donaciones
 */
function exportarDatos(donante, donaciones) {
  const contenido = JSON.stringify({ exportado_el: new Date().toISOString(), donante, donaciones }, null, 2);
  const url = URL.createObjectURL(new Blob([contenido], { type: 'application/json' }));
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `donante-${donante.id}.json`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Abre el modal de confirmación de supresión. Si hay donaciones, explica que se
 * conservan por obligación legal y que solo se limitará el tratamiento.
 * @param {Object} donante
 * @param {number} numDonaciones
 * @param {function(): void} alConfirmar
 */
function confirmarSupresion(donante, numDonaciones, alConfirmar) {
  const nombre = escapar(donante.nombre);
  const explicacion = numDonaciones > 0
    ? `<p>${nombre} tiene ${numDonaciones === 1 ? '1 donación registrada' : `${numDonaciones} donaciones registradas`}. Deben conservarse por obligación legal (art. 17.3.b RGPD), por lo que el donante no se eliminará.</p>
       <p>Si continúas, se limitará el tratamiento de sus datos: no se podrán modificar ni registrar nuevas donaciones, y las donaciones y certificados seguirán disponibles durante el plazo legal.</p>`
    : `<p>Se eliminarán de forma definitiva los datos de ${nombre}. Esta acción no se puede deshacer.</p>`;
  openModal({
    titulo: 'Eliminar donante',
    rol: 'alertdialog',
    focoInicial: '#cancelar-supresion',
    contenidoHtml: `
      ${explicacion}
      <div class="form-acciones">
        <button type="button" class="btn btn-secundario" id="cancelar-supresion">Cancelar</button>
        <button type="button" class="btn btn-peligro" id="confirmar-supresion">${numDonaciones > 0 ? 'Limitar tratamiento' : 'Eliminar definitivamente'}</button>
      </div>`,
  });
  document.getElementById('cancelar-supresion').addEventListener('click', closeModal);
  document.getElementById('confirmar-supresion').addEventListener('click', () => {
    closeModal();
    alConfirmar();
  });
}

/**
 * Renderiza el detalle de un donante con sus donaciones y el ejercicio de derechos.
 * @param {{params: {id: string}, aviso?: string|null}} contexto
 */
export function renderDetalleDonante({ params, aviso = null }) {
  const donante = getDonantes().find(d => d.id === params.id);
  if (!donante) {
    renderNoEncontrado();
    return;
  }
  const donaciones = getDonaciones().filter(d => d.donante_id === donante.id);
  const limitado = Boolean(donante.tratamiento_limitado);
  const filas = donaciones.map(d => `
    <tr>
      <td>${escapar(formatearFecha(d.fecha))}</td>
      <td class="importe">${escapar(formatearImporte(d.importe))}</td>
      <td>${escapar(etiquetaFormaPago(d.forma_pago))}</td>
      <td><a class="btn btn-secundario btn-sm" href="#/certificado/${escapar(d.id)}">Ver certificado<span class="visually-hidden"> de la donación del ${escapar(formatearFecha(d.fecha))}</span></a></td>
    </tr>`).join('');

  const filasAnuales = agruparPorEjercicio(donaciones).map(({ ejercicio, donaciones: delEjercicio, total }) => `
    <tr>
      <td>${escapar(ejercicio)}</td>
      <td>${delEjercicio.length}</td>
      <td class="importe">${escapar(formatearImporte(total))}</td>
      <td><a class="btn btn-secundario btn-sm" href="#/certificado-anual/${escapar(donante.id)}/${escapar(ejercicio)}">Certificado anual ${escapar(ejercicio)}<span class="visually-hidden"> de ${escapar(donante.nombre)}</span></a></td>
    </tr>`).join('');

  document.getElementById('app-root').innerHTML = `
    <div class="seccion-cabecera">
      <h1>${escapar(donante.nombre)}</h1>
      ${limitado ? '' : `<a class="btn btn-primario" href="#/donaciones/nueva?donante=${escapar(donante.id)}">Nueva donación para este donante</a>`}
    </div>
    ${REGION_ESTADO}
    ${REGION_AVISO}
    ${limitado ? `<p class="bloque-destacado">El tratamiento de los datos de este donante está limitado desde el ${escapar(formatearFechaHora(donante.tratamiento_limitado.fecha))}. Sus donaciones y certificados se conservan durante el plazo legal (art. 17.3.b RGPD).</p>` : ''}
    <section class="tarjeta" aria-labelledby="titulo-datos">
      <h2 id="titulo-datos">Datos fiscales</h2>
      <dl class="cert-campo">
        <dt>NIF</dt>
        <dd>
          <div class="td-acciones">
            <span class="texto-nif" id="valor-nif">${escapar(enmascararNif(donante.nif))}</span>
            <button type="button" class="btn btn-secundario" id="alternar-nif" aria-pressed="false">Mostrar NIF</button>
          </div>
        </dd>
        <dt>Domicilio fiscal</dt><dd>${escapar(formatearDomicilio(donante.domicilio))}</dd>
        <dt>Fecha de alta</dt><dd>${escapar(formatearFecha(donante.fecha_alta))}</dd>
        <dt>Información de protección de datos</dt><dd>${escapar(describirConsentimiento(donante.consentimiento_rgpd))}</dd>
      </dl>
    </section>
    <section class="tarjeta" aria-labelledby="titulo-derechos">
      <h2 id="titulo-derechos">Derechos del donante</h2>
      <div class="form-acciones">
        <button type="button" class="btn btn-secundario" id="exportar-donante">Exportar datos del donante</button>
        ${limitado ? '' : `<a class="btn btn-secundario" href="#/donantes/${escapar(donante.id)}/editar">Editar donante</a>
        <button type="button" class="btn btn-peligro" id="eliminar-donante">Eliminar donante</button>`}
      </div>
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
    ${donaciones.length === 0 ? '' : `<section aria-labelledby="titulo-anuales">
      <h2 id="titulo-anuales">Certificados anuales</h2>
      <div class="tabla-contenedor">
        <table>
          <caption class="visually-hidden">Certificados anuales de ${escapar(donante.nombre)}</caption>
          <thead><tr><th scope="col">Ejercicio</th><th scope="col">Donaciones</th><th scope="col">Total</th><th scope="col">Certificado</th></tr></thead>
          <tbody>${filasAnuales}</tbody>
        </table>
      </div>
    </section>`}
    <a class="btn btn-secundario" href="#/donantes">Volver al listado</a>`;

  if (aviso) anunciar(aviso);
  const avisoVersion = avisoVersionPolitica(donante.consentimiento_rgpd);
  if (avisoVersion) anunciar(avisoVersion, { id: 'aviso-vista', clase: 'bloque-destacado' });

  const botonNif = document.getElementById('alternar-nif');
  botonNif.addEventListener('click', () => {
    const visible = botonNif.getAttribute('aria-pressed') !== 'true';
    botonNif.setAttribute('aria-pressed', String(visible));
    document.getElementById('valor-nif').textContent = visible ? donante.nif : enmascararNif(donante.nif);
    anunciar(visible ? 'NIF visible.' : 'NIF oculto.');
  });

  document.getElementById('exportar-donante').addEventListener('click', () => {
    exportarDatos(donante, donaciones);
    anunciar(`Datos exportados: se ha descargado el archivo donante-${donante.id}.json.`);
  });

  document.getElementById('eliminar-donante')?.addEventListener('click', () => {
    confirmarSupresion(donante, donaciones.length, () => {
      if (suprimirDonante(donante.id) === 'eliminado') {
        navegar('/donantes', 'Donante eliminado correctamente.');
        return;
      }
      renderDetalleDonante({
        params,
        aviso: 'Las donaciones se conservan por obligación legal (art. 17.3.b RGPD). El tratamiento de los datos del donante queda limitado.',
      });
      document.getElementById('app-root').focus();
    });
  });
}
