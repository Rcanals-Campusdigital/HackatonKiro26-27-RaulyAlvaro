---
name: emitir-certificado-art-24-3
description: Emitir o modificar el certificado de un donativo en dinero conforme al art. 24.3 de la Ley 49/2002 (y art. 6.1 del RD 1270/2003) en el proyecto Gestión de Donaciones ONG. Úsala al tocar el certificado, sus textos legales o los datos de la entidad que aparecen en él.
---

# Emitir el certificado de un donativo (art. 24.3 Ley 49/2002)

Texto orientativo para un prototipo con datos ficticios. No es asesoramiento jurídico: su revisión corresponde a una persona profesional.

## Qué exige la norma

El art. 24.3 de la Ley 49/2002 y el art. 6.1 del Real Decreto 1270/2003 piden que la certificación contenga, al menos:

| Extremo | Aplica a donativos en dinero | Dónde está en el proyecto |
|---|---|---|
| (a) NIF y datos de identificación del donante y de la entidad | Sí | Secciones "Entidad beneficiaria" y "Persona donante" de `construirCertificado` |
| (b) Mención expresa de que la entidad está incluida entre las reguladas en el **artículo 16** de la Ley 49/2002 | Sí | Declaración de "Entidad beneficiaria" |
| (c) Fecha e importe del donativo | Sí | Sección "Donación" |
| (d) Documento que acredite la entrega del bien | **No**: solo donativos no dinerarios | No se añade |
| (e) Destino que la entidad dará a lo donado | Sí | Sección "Destino del donativo", con `destino_donativos` de `data/entidad.json` |
| (f) Carácter irrevocable, sin perjuicio de las normas imperativas civiles sobre revocación de donaciones | Sí | Declaración de "Destino del donativo" |

Fuentes: art. 24.3 de la Ley 49/2002 y art. 6.1 del RD 1270/2003 en boe.es. El art. 4 del reglamento no regula el certificado.

## Dónde está el código

- `src/js/views/certificado.js`: `construirCertificado({ entidad, donante, donacion, fechaEmision })` es una función pura que devuelve el HTML. `renderCertificado` obtiene los datos, comprueba que la entidad tiene `destino_donativos` y conecta el botón de imprimir.
- `data/entidad.json`: denominación, NIF, domicilio, `regimen_fiscal` y `destino_donativos`.
- `tests/certificado.test.mjs`: una prueba por extremo (a, b, c, e, f), otra que comprueba que no se añade el (d) y otra del escape de HTML.
- `src/css/main.css`: bloque `@media print` del certificado (11 pt como mínimo, sin navegación, pie ni botones).

## Cómo cambiar el certificado sin romperlo

1. Lee el texto vigente del art. 24 en boe.es antes de cambiar nada.
2. Cambia `construirCertificado` y actualiza la prueba del extremo afectado en la misma tarea.
3. Escapa con `escapar()` todo dato que se inserte en el HTML.
4. Si cambia la estructura de `data/entidad.json`, sube `VERSION_ESQUEMA` y añade la migración en `store.js`, con su prueba.
5. Ejecuta `node --test "tests/*.test.mjs"` y revisa la emulación de impresión: nada por debajo de 11 pt y sin navegación, pie ni botones.
6. Los datos de demo siguen siendo ficticios.
