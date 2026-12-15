/**
 * markdown.js — Conversor mínimo de Markdown a HTML para los textos legales.
 * Soporta: encabezados (#, ##), citas (>), listas (-), reglas (---),
 * párrafos, negrita (**) y cursiva (*). El texto se escapa antes de convertir.
 * Gestión de Donaciones ONG · Ley 49/2002
 */

import { escapar } from './format.js';

/**
 * Convierte formato en línea (negrita y cursiva) sobre texto ya escapado.
 * @param {string} texto
 * @returns {string}
 */
function formatoEnLinea(texto) {
  return escapar(texto)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');
}

/**
 * Convierte un documento Markdown simple en HTML.
 * @param {string} md
 * @returns {string}
 */
export function markdownAHtml(md) {
  const html = [];
  let enLista = false;

  const cerrarLista = () => {
    if (enLista) {
      html.push('</ul>');
      enLista = false;
    }
  };

  for (const linea of md.split(/\r?\n/)) {
    const texto = linea.trim();

    if (texto.startsWith('- ')) {
      if (!enLista) {
        html.push('<ul>');
        enLista = true;
      }
      html.push(`<li>${formatoEnLinea(texto.slice(2))}</li>`);
      continue;
    }

    cerrarLista();

    if (texto === '' || texto === '---') continue;
    if (texto.startsWith('# ')) continue;

    if (texto.startsWith('## ')) {
      html.push(`<h3>${formatoEnLinea(texto.slice(3))}</h3>`);
    } else if (texto.startsWith('> ')) {
      html.push(`<blockquote>${formatoEnLinea(texto.slice(2))}</blockquote>`);
    } else {
      html.push(`<p>${formatoEnLinea(texto)}</p>`);
    }
  }

  cerrarLista();
  return html.join('\n');
}
