/**
 * legal.js — Carga y muestra los textos legales en el modal compartido.
 */
import { openModal } from './modal.js';
import { markdownAHtml } from '../markdown.js';
import { VERSION_POLITICA } from '../constantes.js';

const TEXTOS_LEGALES = {
  'aviso-legal':          { titulo: 'Aviso Legal',             fichero: '../docs/aviso-legal.md' },
  'politica-privacidad':  { titulo: 'Política de Privacidad',  fichero: '../docs/politica-privacidad.md' },
};

/**
 * Carga un texto legal y lo muestra en un modal.
 * @param {'aviso-legal'|'politica-privacidad'} clave
 */
export async function mostrarTextoLegal(clave) {
  const { titulo, fichero } = TEXTOS_LEGALES[clave];
  try {
    const respuesta = await fetch(fichero);
    if (!respuesta.ok) throw new Error(respuesta.statusText);
    const texto = (await respuesta.text()).replaceAll('{{VERSION_POLITICA}}', VERSION_POLITICA);
    openModal({ titulo, contenidoHtml: markdownAHtml(texto) });
  } catch {
    openModal({ titulo, contenidoHtml: '<p>No se ha podido cargar el texto. Inténtalo de nuevo más tarde.</p>' });
  }
}
