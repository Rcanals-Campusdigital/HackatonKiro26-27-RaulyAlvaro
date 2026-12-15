/**
 * router.js — Enrutador hash para la SPA.
 * Gestión de Donaciones ONG · Ley 49/2002
 */

/** Mapa de rutas registradas: patrón → función de vista. */
const rutas = new Map();

/**
 * Registra una ruta en el router.
 * @param {string} patron  - Patrón de ruta, ej. '/certificado/:id'
 * @param {Function} vista - Función a ejecutar cuando la ruta coincide.
 */
export function registrarRuta(patron, vista) {
  rutas.set(patron, vista);
}

/** Mensaje de confirmación que la próxima vista debe mostrar. */
let avisoPendiente = null;

/**
 * Navega a una ruta hash.
 * @param {string} ruta - Hash sin '#', ej. '/donantes/nuevo'
 * @param {string} [aviso] - Mensaje de confirmación para la vista de destino.
 */
export function navegar(ruta, aviso = null) {
  avisoPendiente = aviso;
  window.location.hash = ruta;
}

/**
 * Extrae los parámetros de una ruta parametrizada.
 * Ej. patron='/donantes/:id', ruta='/donantes/D003' → { id: 'D003' }
 * @param {string} patron
 * @param {string} ruta
 * @returns {Object|null} Parámetros extraídos, o null si no hay coincidencia.
 */
function extraerParams(patron, ruta) {
  const segmentosPatron = patron.split('/');
  const segmentosRuta   = ruta.split('/');
  if (segmentosPatron.length !== segmentosRuta.length) return null;

  const params = {};
  for (let i = 0; i < segmentosPatron.length; i++) {
    if (segmentosPatron[i].startsWith(':')) {
      params[segmentosPatron[i].slice(1)] = segmentosRuta[i];
    } else if (segmentosPatron[i] !== segmentosRuta[i]) {
      return null;
    }
  }
  return params;
}

/**
 * Resuelve la ruta actual y ejecuta la vista correspondiente.
 */
export function resolverRuta() {
  const hash = window.location.hash.slice(1) || '/';

  // Buscar query string para parámetros opcionales (ej. ?donante=D001)
  const [rutaSinQuery, queryStr] = hash.split('?');
  const query = {};
  if (queryStr) {
    queryStr.split('&').forEach(par => {
      const [clave, valor] = par.split('=');
      if (clave) query[decodeURIComponent(clave)] = decodeURIComponent(valor || '');
    });
  }

  // Recorrer rutas registradas buscando coincidencia
  for (const [patron, vista] of rutas) {
    const params = extraerParams(patron, rutaSinQuery);
    if (params !== null) {
      const aviso = avisoPendiente;
      avisoPendiente = null;
      vista({ params, query, aviso });
      actualizarNavActiva(rutaSinQuery);
      document.getElementById('app-root').focus();
      return;
    }
  }

  // Ruta no encontrada → redirigir a inicio
  navegar('/');
}

/**
 * Marca el enlace de navegación activo según la ruta actual.
 * @param {string} rutaActual
 */
function actualizarNavActiva(rutaActual) {
  const enlaces = document.querySelectorAll('#app-nav a[data-ruta]');
  enlaces.forEach(a => {
    const ruta = a.getAttribute('data-ruta');
    const activo = rutaActual === ruta || (ruta !== '/' && rutaActual.startsWith(ruta));
    a.setAttribute('aria-current', activo ? 'page' : 'false');
  });
}

/**
 * Inicializa el router: escucha hashchange y resuelve la ruta inicial.
 */
export function initRouter() {
  window.addEventListener('hashchange', resolverRuta);
  resolverRuta();
}
