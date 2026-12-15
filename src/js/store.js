/**
 * store.js — Capa de datos: localStorage con precarga desde JSON sintéticos.
 * Gestión de Donaciones ONG · Ley 49/2002
 */

const STORAGE_KEYS = {
  ENTIDAD:    'ong_entidad',
  DONANTES:   'ong_donantes',
  DONACIONES: 'ong_donaciones',
};

/**
 * Inicializa el store: si no hay datos en localStorage, los carga desde
 * los JSON de /data/. Se llama una sola vez al arrancar la app.
 * @returns {Promise<void>}
 */
export async function initStore() {
  const necesitaCarga =
    !localStorage.getItem(STORAGE_KEYS.ENTIDAD) ||
    !localStorage.getItem(STORAGE_KEYS.DONANTES) ||
    !localStorage.getItem(STORAGE_KEYS.DONACIONES);

  if (!necesitaCarga) return;

  const [entidad, donantes, donaciones] = await Promise.all([
    fetch('../data/entidad.json').then(r => r.json()),
    fetch('../data/donantes.json').then(r => r.json()),
    fetch('../data/donaciones.json').then(r => r.json()),
  ]);

  localStorage.setItem(STORAGE_KEYS.ENTIDAD,    JSON.stringify(entidad));
  localStorage.setItem(STORAGE_KEYS.DONANTES,   JSON.stringify(donantes));
  localStorage.setItem(STORAGE_KEYS.DONACIONES, JSON.stringify(donaciones));
}

/**
 * Devuelve el objeto con los datos de la entidad ONG.
 * @returns {Object}
 */
export function getEntidad() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.ENTIDAD) || '{}');
}

/**
 * Devuelve el array de donantes.
 * @returns {Array}
 */
export function getDonantes() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.DONANTES) || '[]');
}

/**
 * Devuelve el array de donaciones.
 * @returns {Array}
 */
export function getDonaciones() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.DONACIONES) || '[]');
}

/**
 * Genera un ID único para donantes con prefijo D y número secuencial.
 * @returns {string}
 */
function generarIdDonante() {
  const donantes = getDonantes();
  if (donantes.length === 0) return 'D001';
  const nums = donantes.map(d => parseInt(d.id.replace('D', ''), 10)).filter(n => !isNaN(n));
  const siguiente = Math.max(...nums) + 1;
  return 'D' + String(siguiente).padStart(3, '0');
}

/**
 * Genera un ID único para donaciones con prefijo DON y número secuencial.
 * @returns {string}
 */
function generarIdDonacion() {
  const donaciones = getDonaciones();
  if (donaciones.length === 0) return 'DON001';
  const nums = donaciones.map(d => parseInt(d.id.replace('DON', ''), 10)).filter(n => !isNaN(n));
  const siguiente = Math.max(...nums) + 1;
  return 'DON' + String(siguiente).padStart(3, '0');
}

/**
 * Guarda un nuevo donante en localStorage.
 * @param {Object} datos - Datos del formulario sin ID ni fecha_alta.
 * @returns {Object} El donante guardado con ID y fecha_alta asignados.
 */
export function saveDonante(datos) {
  const donantes = getDonantes();
  const nuevo = {
    ...datos,
    id: generarIdDonante(),
    fecha_alta: new Date().toISOString().slice(0, 10),
    consentimiento_rgpd: true,
  };
  donantes.push(nuevo);
  localStorage.setItem(STORAGE_KEYS.DONANTES, JSON.stringify(donantes));
  return nuevo;
}

/**
 * Guarda una nueva donación en localStorage.
 * @param {Object} datos - Datos del formulario sin ID.
 * @returns {Object} La donación guardada con ID asignado.
 */
export function saveDonacion(datos) {
  const donaciones = getDonaciones();
  const nueva = {
    ...datos,
    id: generarIdDonacion(),
    importe: parseFloat(datos.importe),
  };
  donaciones.push(nueva);
  localStorage.setItem(STORAGE_KEYS.DONACIONES, JSON.stringify(donaciones));
  return nueva;
}
