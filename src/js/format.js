/**
 * format.js — Utilidades de formato y escape compartidas por las vistas.
 * Gestión de Donaciones ONG · Ley 49/2002
 */

const FORMAS_PAGO = {
  transferencia: 'Transferencia bancaria',
  tarjeta:       'Tarjeta de crédito/débito',
  domiciliacion: 'Domiciliación bancaria',
  efectivo:      'Efectivo',
};

/**
 * Escapa caracteres HTML para insertar texto de usuario de forma segura.
 * @param {string} texto
 * @returns {string}
 */
export function escapar(texto) {
  return String(texto)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formatea un importe como moneda en euros (ej. 1.250,50 €).
 * @param {number} importe
 * @returns {string}
 */
export function formatearImporte(importe) {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(importe);
}

/**
 * Formatea una fecha ISO (AAAA-MM-DD) como "14 de febrero de 2024".
 * @param {string} fechaIso
 * @returns {string}
 */
export function formatearFecha(fechaIso) {
  const [anio, mes, dia] = fechaIso.split('-').map(Number);
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(anio, mes - 1, dia));
}

/**
 * Formatea una fecha ISO con hora como "14 de febrero de 2024, 10:30".
 * @param {string} fechaHoraIso
 * @returns {string}
 */
export function formatearFechaHora(fechaHoraIso) {
  return new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'short' })
    .format(new Date(fechaHoraIso));
}

/**
 * Devuelve la etiqueta legible de una forma de pago.
 * @param {string} clave
 * @returns {string}
 */
export function etiquetaFormaPago(clave) {
  return FORMAS_PAGO[clave] || clave;
}

/**
 * Devuelve las formas de pago como pares clave/etiqueta.
 * @returns {Array<[string, string]>}
 */
export function listarFormasPago() {
  return Object.entries(FORMAS_PAGO);
}

/**
 * Enmascara un NIF mostrando solo los 4 primeros y el último carácter.
 * @param {string} nif
 * @returns {string}
 */
export function enmascararNif(nif) {
  if (nif.length <= 5) return nif;
  return nif.slice(0, 4) + '*'.repeat(nif.length - 5) + nif.slice(-1);
}

/**
 * Formatea un domicilio estructurado en una sola línea.
 * @param {{calle:string, cp:string, municipio:string, provincia:string}} d
 * @returns {string}
 */
export function formatearDomicilio(d) {
  return `${d.calle}, ${d.cp} ${d.municipio} (${d.provincia})`;
}
