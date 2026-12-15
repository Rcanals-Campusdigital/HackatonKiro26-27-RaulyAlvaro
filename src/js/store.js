/**
 * store.js — Capa de datos: localStorage con precarga desde JSON sintéticos.
 * Gestión de Donaciones ONG · Ley 49/2002
 */

import { VERSION_POLITICA, VERSION_POLITICA_MIGRADA, VERSION_ESQUEMA } from './constantes.js';

const RUTA_ENTIDAD = '../data/entidad.json';

const STORAGE_KEYS = {
  ENTIDAD:    'ong_entidad',
  DONANTES:   'ong_donantes',
  DONACIONES: 'ong_donaciones',
  VERSION_ESQUEMA: 'ong_version_esquema',
};

/**
 * Descarga y analiza un fichero JSON de datos.
 * @param {string} ruta
 * @returns {Promise<any>}
 */
function cargarJson(ruta) {
  return fetch(ruta).then(r => r.json());
}

/**
 * Migra los datos guardados al esquema vigente. Es idempotente.
 * Esquema 1 → 2: `consentimiento_rgpd` pasa de booleano a objeto con fecha y versión.
 * Esquema 2 → 3: `ong_entidad` se recarga desde `data/entidad.json` (gana `destino_donativos`).
 * @returns {Promise<void>}
 */
async function migrarEsquema() {
  const guardada = parseInt(localStorage.getItem(STORAGE_KEYS.VERSION_ESQUEMA), 10) || 1;
  if (guardada >= VERSION_ESQUEMA) return;
  const entidad = guardada < 3 ? await cargarJson(RUTA_ENTIDAD) : null;
  if (guardada < 2) {
    const donantes = getDonantes().map(d => typeof d.consentimiento_rgpd === 'object' && d.consentimiento_rgpd !== null ? d : {
      ...d,
      consentimiento_rgpd: {
        aceptado: d.consentimiento_rgpd === true,
        fecha: `${d.fecha_alta}T00:00:00.000Z`,
        version_politica: VERSION_POLITICA_MIGRADA,
      },
    });
    localStorage.setItem(STORAGE_KEYS.DONANTES, JSON.stringify(donantes));
  }
  if (entidad) localStorage.setItem(STORAGE_KEYS.ENTIDAD, JSON.stringify(entidad));
  localStorage.setItem(STORAGE_KEYS.VERSION_ESQUEMA, String(VERSION_ESQUEMA));
}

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

  if (!necesitaCarga) {
    await migrarEsquema();
    return;
  }

  const [entidad, donantes, donaciones] = await Promise.all([
    cargarJson(RUTA_ENTIDAD),
    cargarJson('../data/donantes.json'),
    cargarJson('../data/donaciones.json'),
  ]);

  localStorage.setItem(STORAGE_KEYS.ENTIDAD,    JSON.stringify(entidad));
  localStorage.setItem(STORAGE_KEYS.DONANTES,   JSON.stringify(donantes));
  localStorage.setItem(STORAGE_KEYS.DONACIONES, JSON.stringify(donaciones));
  localStorage.setItem(STORAGE_KEYS.VERSION_ESQUEMA, String(VERSION_ESQUEMA));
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
    consentimiento_rgpd: {
      aceptado: true,
      fecha: new Date().toISOString(),
      version_politica: VERSION_POLITICA,
    },
  };
  donantes.push(nuevo);
  localStorage.setItem(STORAGE_KEYS.DONANTES, JSON.stringify(donantes));
  return nuevo;
}

/**
 * Rectifica los datos de un donante. Conserva id, fecha de alta y consentimiento.
 * No actúa sobre donantes con el tratamiento limitado.
 * @param {string} id
 * @param {Object} datos - Nombre, NIF y domicilio ya validados.
 * @returns {Object|null} El donante actualizado, o null si no existe o está limitado.
 */
export function updateDonante(id, datos) {
  const donantes = getDonantes();
  const indice = donantes.findIndex(d => d.id === id);
  if (indice === -1 || donantes[indice].tratamiento_limitado) return null;
  donantes[indice] = { ...donantes[indice], ...datos };
  localStorage.setItem(STORAGE_KEYS.DONANTES, JSON.stringify(donantes));
  return donantes[indice];
}

/**
 * Atiende una solicitud de supresión (art. 17 RGPD).
 * Sin donaciones, elimina al donante. Con donaciones, las conserva por obligación
 * legal (art. 17.3.b) y marca al donante con el tratamiento limitado.
 * @param {string} id
 * @returns {'eliminado'|'limitado'|null} Resultado, o null si el donante no existe.
 */
export function suprimirDonante(id) {
  const donantes = getDonantes();
  const donante = donantes.find(d => d.id === id);
  if (!donante) return null;
  if (getDonaciones().some(d => d.donante_id === id)) {
    donante.tratamiento_limitado = { fecha: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.DONANTES, JSON.stringify(donantes));
    return 'limitado';
  }
  localStorage.setItem(STORAGE_KEYS.DONANTES, JSON.stringify(donantes.filter(d => d.id !== id)));
  return 'eliminado';
}

/**
 * Guarda una nueva donación en localStorage.
 * No registra donaciones de un donante inexistente o con el tratamiento limitado.
 * @param {Object} datos - Datos del formulario sin ID.
 * @returns {Object|null} La donación guardada con ID asignado, o null si no procede.
 */
export function saveDonacion(datos) {
  const donante = getDonantes().find(d => d.id === datos.donante_id);
  if (!donante || donante.tratamiento_limitado) return null;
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
