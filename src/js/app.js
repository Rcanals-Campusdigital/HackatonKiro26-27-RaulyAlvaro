/**
 * app.js — Punto de entrada: inicializa datos, componentes globales y rutas.
 */

import { initStore } from './store.js';
import { registrarRuta, initRouter } from './router.js';
import { renderNav } from './components/nav.js';
import { renderFooter } from './components/footer.js';
import { renderEntidad } from './views/entidad.js';
import { renderListadoDonantes, renderFormularioDonante, renderDetalleDonante, renderEditarDonante } from './views/donantes.js';
import { renderHistorialDonaciones, renderFormularioDonacion } from './views/donaciones.js';
import { renderCertificado } from './views/certificado.js';
import { renderCertificadoAnual } from './views/certificadoAnual.js';

async function arrancar() {
  try {
    await initStore();
  } catch {
    document.getElementById('app-root').innerHTML =
      '<p class="bloque-error" role="alert">No se han podido cargar los datos. Abre la aplicación desde un servidor local (consulta el README).</p>';
    return;
  }

  renderNav();
  renderFooter();

  registrarRuta('/', renderEntidad);
  registrarRuta('/donantes', renderListadoDonantes);
  registrarRuta('/donantes/nuevo', renderFormularioDonante);
  registrarRuta('/donantes/:id', renderDetalleDonante);
  registrarRuta('/donantes/:id/editar', renderEditarDonante);
  registrarRuta('/donaciones', renderHistorialDonaciones);
  registrarRuta('/donaciones/nueva', renderFormularioDonacion);
  registrarRuta('/certificado/:id', renderCertificado);
  registrarRuta('/certificado-anual/:donanteId/:ejercicio', renderCertificadoAnual);

  initRouter();
}

arrancar();
