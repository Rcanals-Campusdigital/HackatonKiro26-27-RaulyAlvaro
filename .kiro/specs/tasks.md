# Plan de Tareas
## Gestión de Donaciones ONG (Ley 49/2002)

> Versión 1.5 · Fases 1 a 6  
> Regla: cada tarea produce archivos limpios y completos. No se avanza a la siguiente hasta que la actual está verificada.

---

## TAREA 1 · Datos sintéticos y textos legales

**Archivos a crear:**
- `data/entidad.json`
- `data/donantes.json`
- `data/donaciones.json`
- `docs/aviso-legal.md`
- `docs/politica-privacidad.md`

**Qué hacer:**
1. Crear `data/entidad.json` con los datos de la ONG ficticia según el modelo del diseño (denominación, NIF `G00000001`, domicilio ficticio, referencia a Ley 49/2002).
2. Crear `data/donantes.json` con 5 donantes sintéticos. Todos los NIF con formato ficticio (`0000000XR`, etc.), nombres inventados, domicilios ficticios. Incluir el campo `consentimiento_rgpd` (en la fase 2 pasa a ser un objeto `{ aceptado, fecha, version_politica }`).
3. Crear `data/donaciones.json` con 8 donaciones sintéticas distribuidas entre los 5 donantes, con fechas y formas de pago variadas. Importes variados entre 25 € y 500 €.
4. Crear `docs/aviso-legal.md` con un borrador orientativo que mencione que es un texto de demo y no constituye asesoramiento jurídico.
5. Crear `docs/politica-privacidad.md` con un borrador orientativo (responsable ficticio, finalidades, derechos ARCO, plazo de conservación) con la misma advertencia de demo.

**Criterio de verificación:** Los cinco archivos existen, son JSON/Markdown válidos, no contienen datos reales y siguen el modelo de datos definido en `design.md`.

---

## TAREA 2 · Shell HTML, CSS base y sistema de diseño

**Archivos a crear:**
- `src/index.html`
- `src/css/main.css`

**Qué hacer:**
1. Crear `src/index.html` con:
   - `<!DOCTYPE html>`, `lang="es"`, `charset="UTF-8"`, `viewport` responsive.
   - `<meta name="description">` con descripción de la app.
   - `<link rel="stylesheet" href="css/main.css">`.
   - Esqueleto semántico: `<header>` (con `<nav>`), `<main id="app-root">`, `<footer id="app-footer">`.
   - `<script type="module" src="js/app.js">` al final del `<body>`.
2. Crear `src/css/main.css` con:
   - Variables CSS: colores (fondo, texto, primario, foco, error, borde), tipografía (familia, tamaños), espaciado (escala de 4px).
   - Reset mínimo (`box-sizing: border-box`, `margin: 0`).
   - Estilos de layout global: `body`, `.container`, `<main>`.
   - Clase `.btn` con `min-height: 44px`, variantes `.btn-primario` y `.btn-secundario`.
   - `:focus-visible` global.
   - Estilos para formularios: `.form-group`, `label`, `input`, `select`.
   - Estilos para tablas responsive (contenedor con `overflow-x: auto`).
   - Bloque `@media print` que oculta `<nav>`, `<footer>`, `.btn`, `.no-print` y fija tipografía ≥ 11pt.
   - Media queries mobile-first: base (320px+), 480px, 768px, 1024px.

**Criterio de verificación:** Abrir `index.html` con un servidor local muestra una página en blanco sin errores en consola, con el esqueleto HTML correcto visible en el inspector.

---

## TAREA 3 · Router, Store y arranque de la app

**Archivos a crear:**
- `src/js/router.js`
- `src/js/store.js`
- `src/js/app.js`

**Qué hacer:**
1. Crear `src/js/store.js`:
   - Constantes de claves de `localStorage` (`STORAGE_KEYS`).
   - Función `initStore()`: comprueba si ya hay datos; si no, hace `fetch` a los tres JSON de `data/` y los escribe en `localStorage`.
   - Funciones `getEntidad()`, `getDonantes()`, `getDonaciones()`.
   - Funciones `saveDonante(donante)` y `saveDonacion(donacion)`: asignan ID incremental, guardan y devuelven el objeto guardado.
2. Crear `src/js/router.js`:
   - Tabla de rutas que mapea patrones hash a funciones de vista.
   - Función `navigate(hash)` que actualiza `window.location.hash`.
   - Escucha `hashchange` y `DOMContentLoaded` para renderizar la vista inicial.
   - Extrae parámetros de ruta (ej. el `:id` de `#/certificado/DON001`).
3. Crear `src/js/app.js`:
   - Importa `initStore` y el router.
   - En `DOMContentLoaded`: llama a `initStore()` (devuelve una Promise), luego inicializa el router.

**Criterio de verificación:** Cambiar el hash en el navegador no provoca errores en consola. `localStorage` contiene los datos de los tres JSON tras la primera carga.

---

## TAREA 4 · Componentes transversales (nav, footer, modal)

**Archivos a crear:**
- `src/js/components/nav.js`
- `src/js/components/footer.js`
- `src/js/components/modal.js`

**Qué hacer:**
1. Crear `src/js/components/nav.js`:
   - Función `renderNav()` que inyecta el `<nav>` en `<header>` con los tres enlaces de navegación (Entidad, Donantes y Donaciones).
   - Marca el enlace activo según `window.location.hash` con `aria-current="page"`.
   - Se llama una vez desde `app.js` tras `initStore`.
2. Crear `src/js/components/footer.js`:
   - Función `renderFooter()` que inyecta el `<footer>` con copyright, advertencia de datos ficticios y los dos enlaces legales.
   - Los enlaces llaman a `openModal()` de `modal.js` con el contenido correspondiente.
3. Crear `src/js/components/modal.js`:
   - Función `openModal({ titulo, contenidoHtml })` que crea e inserta el modal en el DOM.
   - `role="dialog"`, `aria-modal="true"`, `aria-labelledby` apuntando al `<h2>` del título.
   - Trampa de foco (focus trap): Tab y Shift+Tab solo mueven el foco dentro del modal.
   - Cierre con la tecla Escape y con el botón ×.
   - Función `closeModal()` que elimina el modal del DOM y devuelve el foco al elemento que lo abrió.
   - Los textos de `docs/aviso-legal.md` y `docs/politica-privacidad.md` se cargan mediante `fetch` desde `footer.js` y se pasan como HTML (convertidos de Markdown con una función de conversión mínima o ya pre-convertidos a HTML).

**Criterio de verificación:** Los enlaces del footer abren el modal con el texto correcto. El modal se cierra con Escape y con el botón ×. El foco queda atrapado dentro del modal mientras está abierto.

---

## TAREA 5 · Vista: Ficha de la Entidad

**Archivo a crear:**
- `src/js/views/entidad.js`

**Qué hacer:**
1. Función `renderEntidad()` que:
   - Recupera los datos de `store.getEntidad()`.
   - Renderiza en `<main id="app-root">` una sección con `<h1>` y los campos: denominación, NIF, domicilio, y la mención literal completa a la Ley 49/2002.
   - La mención a la ley aparece en un elemento tipográficamente destacado (ej. bloque con borde o fondo sutil) para que sea visible de forma clara.
2. Registrar la ruta `#/` en el router para que llame a `renderEntidad()`.

**Criterio de verificación:** Al cargar la app (o navegar a `#/`), se muestra la ficha con todos los datos de `data/entidad.json` y la mención completa a la Ley 49/2002 sin errores en consola.

---

## TAREA 6 · Vista: Donantes (listado + alta)

**Archivo a crear:**
- `src/js/views/donantes.js`

**Qué hacer:**
1. Función `renderListadoDonantes()`:
   - Muestra una tabla responsive con: nombre, NIF enmascarado (ej. `0000***R`), fecha de alta y botones "Ver detalle" y "Nueva donación".
   - Botón "Añadir donante" que navega a `#/donantes/nuevo`.
2. Función `renderFormularioDonante()`:
   - Formulario con: nombre/razón social, NIF, calle, número, CP, municipio, provincia.
   - Bloque de información básica RGPD (texto visible, no expandible).
   - Casilla de confirmación de lectura de la información de protección de datos, desmarcada por defecto, `required`, con `<label>` asociado. No es el consentimiento: la base jurídica es la ejecución de la relación de donación y la obligación legal.
   - Validación en cliente antes de llamar a `store.saveDonante()`: todos los campos obligatorios, formato NIF.
   - Mensajes de error descriptivos asociados a cada campo (`aria-describedby`).
   - Tras guardar con éxito: mensaje de confirmación y redirección a `#/donantes`.
3. Función `renderDetalleDonante(id)`:
   - Muestra todos los datos del donante (NIF completo en esta vista).
   - Tabla con sus donaciones y enlace al certificado de cada una.
   - Botón "Nueva donación para este donante" que navega a `#/donaciones/nueva` con el donante preseleccionado.
4. Registrar las tres rutas en el router.

**Criterio de verificación:** Se pueden listar, crear y ver donantes. El formulario no se guarda si falta algún campo o si la lectura de la información no está confirmada. El NIF queda enmascarado en el listado pero visible en el detalle.

---

## TAREA 7 · Vista: Donaciones (historial + nueva)

**Archivo a crear:**
- `src/js/views/donaciones.js`

**Qué hacer:**
1. Función `renderHistorialDonaciones()`:
   - Tabla responsive con: nombre del donante, fecha, importe (formato `#.##0,00 €`), forma de pago y botón "Ver certificado".
   - Botón "Registrar donación" que navega a `#/donaciones/nueva`.
2. Función `renderFormularioDonacion(donanteIdPreseleccionado)`:
   - `<select>` de donante (prellenado si se pasa `donanteIdPreseleccionado` por parámetro de hash).
   - Campo de fecha (tipo `date`, no futura).
   - Campo de importe (tipo `number`, positivo, con dos decimales).
   - `<select>` de forma de pago con las cuatro opciones.
   - Validación en cliente antes de llamar a `store.saveDonacion()`.
   - Mensajes de error descriptivos por campo.
   - Tras guardar: confirmación y redirección a `#/donaciones`.
3. Registrar las dos rutas en el router.

**Criterio de verificación:** Se pueden listar y crear donaciones. El historial muestra los datos precargados. Los importes se formatean correctamente. No se puede guardar una donación con fecha futura o importe negativo.

---

## TAREA 8 · Vista: Certificado individual imprimible

**Archivo a crear:**
- `src/js/views/certificado.js`

**Qué hacer:**
1. Función `renderCertificado(donacionId)`:
   - Recupera la donación y el donante del store. Si no existen, muestra un mensaje de error.
   - Genera el número de certificado: `CERT-{AÑO_DONACION}-{parte numérica del ID, con 5 dígitos}` (ej. `CERT-2024-00001`).
   - Renderiza el certificado con la estructura legal exacta definida en `design.md` (sección 4):
     1. Cabecera con datos de la entidad y número de certificado.
     2. Mención literal a la Ley 49/2002.
     3. Datos completos del donante.
     4. Datos de la donación (fecha, importe, forma de pago).
     5. Declaración de irrevocabilidad (texto literal).
     6. Lugar, fecha de emisión y espacio para firma.
   - Botón "Imprimir / Guardar como PDF" que llama a `window.print()` (con clase `.no-print` para que no aparezca en la impresión).
2. Verificar que los estilos `@media print` de `main.css` ocultan nav, footer y botones, y que el certificado se imprime limpio.
3. Registrar la ruta `#/certificado/:id` en el router.

**Criterio de verificación:** Navegar a `#/certificado/DON001` muestra el certificado completo con todos los campos del Art. 24. El botón de impresión abre el diálogo del navegador. En la vista de impresión (Ctrl+P) solo aparece el contenido del certificado, sin navegación ni botones.

---

## TAREA 9 · Verificación final de accesibilidad y responsive

**Sin archivos nuevos.** Revisión y corrección sobre los archivos existentes.

**Qué comprobar y corregir:**

| Comprobación | Herramienta / Método |
|---|---|
| Contraste de colores ≥ 4,5:1 | Inspeccionar variables CSS con DevTools > Accessibility |
| Navegación completa por teclado | Recorrer la app entera usando solo Tab, Enter, Espacio, Escape |
| Foco visible en todos los elementos | Comprobar visualmente el indicador `:focus-visible` |
| Estructura de encabezados | DevTools > Accessibility tree o extensión Headings Map |
| Labels en todos los inputs | Buscar en el código fuente `<input` sin `<label for` asociado |
| Alt en imágenes | Buscar `<img` sin `alt` en el código fuente |
| Vista móvil 320px | DevTools > Device toolbar, anchura 320px, sin scroll horizontal |
| Botones ≥ 44×44px | DevTools > Computed styles sobre cada `.btn` |
| Certificado en impresión | Ctrl+P en la vista del certificado; verificar que no aparecen nav ni botones |
| Validez HTML | Pegar el HTML generado en validator.w3.org |

**Criterio de verificación:** Ningún punto de la tabla anterior tiene defectos. Si se encuentran, se corrigen en los archivos correspondientes antes de dar la fase por completada.

---

## Resumen de entregas por tarea

| Tarea | Archivos | Requisitos cubiertos |
|---|---|---|
| T1 · Datos y textos legales | `data/*.json`, `docs/*.md` | REQ-01-02, REQ-02-08, REQ-03-05, REQ-05-01, REQ-05-08 |
| T2 · Shell y CSS | `src/index.html`, `src/css/main.css` | REQ-05-02 a REQ-05-07 (base) |
| T3 · Router y Store | `src/js/router.js`, `store.js`, `app.js` | Infraestructura para todos los REQ |
| T4 · Nav, Footer, Modal | `src/js/components/*.js` | REQ-05-01 |
| T5 · Vista Entidad | `src/js/views/entidad.js` | REQ-01-01 a REQ-01-03 |
| T6 · Vista Donantes | `src/js/views/donantes.js` | REQ-02-01 a REQ-02-08 |
| T7 · Vista Donaciones | `src/js/views/donaciones.js` | REQ-03-01 a REQ-03-06 |
| T8 · Vista Certificado | `src/js/views/certificado.js` | REQ-04-01 a REQ-04-05 |
| T9 · Verificación final | (correcciones en archivos existentes) | REQ-05-02 a REQ-05-07 (verificación) |

---

# Fase 2 · Protección de datos reforzada (REQ-06)

> Regla: una tarea cada vez, con aprobación entre tareas. Al cerrar cada tarea se comprueba: sin código residual ni imports sin usar, datos de demo ficticios y checklist de accesibilidad y responsive (320 px, áreas táctiles de 44×44 px) de lo tocado.

## TAREA 10 · Textos legales coherentes

**Archivos:** `docs/politica-privacidad.md`, `src/js/views/donantes.js` (bloque de información básica y etiqueta de la casilla).

1. Unificar la base jurídica (art. 6.1.b y 6.1.c RGPD; Ley 49/2002, normativa tributaria y contable). El consentimiento solo para comunicaciones opcionales; indicar que no se envía ninguna.
2. Reescribir la casilla como confirmación de lectura de la información de protección de datos (desmarcada y obligatoria).
3. Añadir a la política: retirada del consentimiento, DPD ficticio, procedencia de los datos, sin decisiones automatizadas, AEAT como destinataria (certificados y modelo 182).
4. Concretar plazos de conservación con la normativa aplicable.
5. Mantener el aviso "texto orientativo, no asesoramiento jurídico".

**Verificación:** REQ-06-01 a 06-06. Ambos textos citan la misma base jurídica; la casilla sigue bloqueando el envío si no está marcada.

## TAREA 11 · Aviso legal (art. 10 LSSI)

**Archivos:** `docs/aviso-legal.md` (y `data/entidad.json` solo si hay que alinear el texto).

1. Añadir los datos de inscripción registral desde `inscripcion_registro`.
2. Comprobar que el texto y el JSON coinciden literalmente.

**Verificación:** REQ-06-07.

## TAREA 12 · Enlace a la política y módulo legal compartido

**Archivos:** `src/js/components/legal.js` (nuevo), `src/js/components/footer.js`, `src/js/views/donantes.js`.

1. Extraer `mostrarTextoLegal` y `TEXTOS_LEGALES` de `footer.js` a `legal.js`.
2. `footer.js` importa de `legal.js`; se eliminan sus imports que queden sin uso (`openModal`, `markdownAHtml`).
3. En el formulario de alta, "Política de Privacidad" pasa a ser `<a href="#" data-legal="politica-privacidad">` que llama a `mostrarTextoLegal`.

**Verificación:** REQ-06-08, 06-09. Una sola definición de `mostrarTextoLegal`; el modal devuelve el foco al enlace al cerrarse.

## TAREA 13 · Registro de la confirmación de lectura y migración

**Archivos:** `src/js/constantes.js` (nuevo), `src/js/store.js`, `src/js/app.js` (si cambia el arranque), `src/js/components/legal.js`, `docs/politica-privacidad.md`, `data/donantes.json`, `src/js/views/donantes.js`.

1. Crear `constantes.js` con `VERSION_POLITICA` y `VERSION_ESQUEMA`.
2. `saveDonante` guarda `{ aceptado: true, fecha: new Date().toISOString(), version_politica: VERSION_POLITICA }`.
3. La política usa el marcador `{{VERSION_POLITICA}}`, que `legal.js` sustituye al renderizar.
4. Actualizar `data/donantes.json` con la nueva estructura.
5. En `store.js`, clave `ong_version_esquema` y función de migración que `initStore` ejecuta antes de leer datos (idempotente, según REQ-06-13).
6. Mostrar versión y fecha aceptadas en el detalle.

**Verificación:** REQ-06-10 a 06-14. Probar con `localStorage` poblado con la estructura antigua: la app carga y conserva todos los registros.

## TAREA 14 · Ejercicio de derechos en el detalle del donante

**Archivos:** `src/js/store.js` (`updateDonante`, `suprimirDonante`), `src/js/views/donantes.js`, `src/js/router.js` (ruta `#/donantes/:id/editar`), `src/css/main.css` (solo lo necesario).

1. Exportar: genera un `Blob` JSON y lo descarga con `donante-{id}.json`.
2. Editar: reutilizar `validar()` del alta (extraer la parte común del formulario para no duplicarla).
3. Eliminar: modal de confirmación accesible (reutilizar `modal.js`; ampliarlo solo si hace falta `role="alertdialog"`). Sin donaciones, se borra; con donaciones, se marca `tratamiento_limitado` y se explica el art. 17.3.b RGPD.
4. Bloquear edición y nuevas donaciones para donantes con tratamiento limitado.
5. Región `role="status"` para todos los mensajes.

**Verificación:** REQ-06-15 a 06-20. Recorrido completo solo con teclado.

## TAREA 15 · Minimización de exposición del NIF

**Archivos:** `src/js/views/donantes.js`, `src/css/main.css` (si hace falta).

1. NIF enmascarado por defecto en el detalle con `enmascararNif`.
2. Botón alternable "Mostrar NIF" con etiqueta fija, `aria-pressed` y anuncio `role="status"`.
3. Confirmar que el certificado sigue mostrando el NIF completo y que ningún otro punto lo expone (incluido el selector de donantes del formulario de donación).

**Verificación:** REQ-06-21 a 06-23.

## TAREA 16 · README

**Archivo:** `Readme.md`.

1. Mantener el briefing del reto.
2. Añadir al principio: arranque en local, sección "Protección de datos" (datos, medidas, derechos, limitaciones, requisitos de producción) y checklist de accesibilidad y responsive.

**Verificación:** REQ-06-24, 06-25.

## Resumen de entregas · Fase 2

| Tarea | Requisitos cubiertos |
|---|---|
| T10 · Textos legales coherentes | REQ-06-01 a 06-06 |
| T11 · Aviso legal | REQ-06-07 |
| T12 · Enlace y módulo legal | REQ-06-08, 06-09 |
| T13 · Confirmación de lectura y migración | REQ-06-10 a 06-14 |
| T14 · Derechos en el detalle | REQ-06-15 a 06-20 |
| T15 · NIF enmascarado | REQ-06-21 a 06-23 |
| T16 · README | REQ-06-24, 06-25 |

---

# Fase 3 · Correcciones y verificación (REQ-07)

> Mismas reglas que la fase 2: cero código residual, datos ficticios, accesibilidad y responsive en lo tocado.

## TAREA 17 · Coherencia de las especificaciones
**Archivos:** `.kiro/specs/design.md`, `tasks.md`, `requirements.md`.
1. `design.md`: modelo 3.2 con `consentimiento_rgpd` como objeto; funciones de `store.js` actualizadas; cabecera de versión.
2. `tasks.md` T1: corregir la mención a `consentimiento_rgpd: true`.
3. `requirements.md` REQ-04-02: ruta `#/certificado/:id`.
4. Cabeceras de versión de los tres documentos.
**Verificación:** REQ-07-01.

## TAREA 18 · Defensa en el almacén
**Archivos:** `src/js/store.js`, `src/js/views/donaciones.js`.
1. `saveDonacion` devuelve `null` si el donante no existe o tiene el tratamiento limitado.
2. La vista muestra el error en el campo Donante y devuelve el foco a él.
**Verificación:** REQ-07-02.

## TAREA 19 · Pruebas automáticas
**Archivos:** `tests/*.test.mjs`, `Readme.md`.
1. Pruebas con `node:test` y un `localStorage` simulado, según REQ-07-03.
2. Documentar `node --test "tests/*.test.mjs"` en el README.
**Verificación:** REQ-07-03. Todas las pruebas pasan.

## TAREA 20 · Anuncios de estado consistentes
**Archivos:** `src/js/components/estado.js` (nuevo), `views/donantes.js`, `views/donaciones.js`.
1. Extraer `anunciar` a `estado.js`, con la región `<p id="estado-vista" role="status">` siempre presente.
2. Usarla en listado, historial y detalle. Eliminar la copia local y los `<p role="status">` con texto.
**Verificación:** REQ-07-04.

## TAREA 21 · NIF en el formulario de edición
**Archivo:** `src/js/views/donantes.js`.
1. NIF enmascarado con botón "Modificar NIF" que revela el campo y le da el foco.
2. Si no se revela, `gestionarEnvio` usa el NIF original.
**Verificación:** REQ-07-05.

## TAREA 22 · Plazos legales y README
**Archivos:** `docs/politica-privacidad.md`, `Readme.md`, `.kiro/steering/proyecto.md`.
1. Ajustar la redacción de los plazos al texto del BOE.
2. README: casillas verificadas, pendientes manuales, pruebas, nota de revisión profesional.
3. Steering: las pruebas viven en `tests/` y no cuentan como código residual.
**Verificación:** REQ-07-06, 07-07.

## Resumen de entregas · Fase 3

| Tarea | Requisitos |
|---|---|
| T17 · Coherencia de specs | REQ-07-01 |
| T18 · Defensa en el almacén | REQ-07-02 |
| T19 · Pruebas automáticas | REQ-07-03 |
| T20 · Anuncios de estado | REQ-07-04 |
| T21 · NIF en edición | REQ-07-05 |
| T22 · Plazos y README | REQ-07-06, 07-07 |

---

# Fase 4 · Correcciones, cumplimiento del certificado y huecos abiertos (REQ-08)

> Una tarea cada vez, con aprobación entre tareas. Al cerrar cada tarea: `node --check` sobre `src/js`, `node --test "tests/*.test.mjs"`, auditoría con axe-core y Playwright instalados en una carpeta temporal fuera del repositorio (sin `package.json` ni `node_modules` en el proyecto), comprobación de que no queda código residual ni imports sin usar, datos de demo ficticios, y borrado de las carpetas temporales. Cada cierre incluye cómo comprobar a mano lo tocado (teclado, 320 px y lector de pantalla).

## Bloque previo · Correcciones de código

Las tareas A, B y C equivalen a T18, T20 y T21. Antes de escribir código se comprueba qué está hecho y solo se implementa lo que falta.

### TAREA A · Defensa en el almacén
**Estado previo (T18):** `saveDonacion` ya devuelve `null` sin escribir si el donante no existe o está limitado. La vista no redirige y conserva los valores, pero muestra el error en el párrafo del campo Donante, sin `role="alert"`.
**Archivos:** `src/js/views/donaciones.js`, `tests/store.test.mjs` (solo si falta comprobar que no se escribe nada).
1. Mostrar el fallo de `saveDonacion` en un elemento `role="alert"`, conservando valores y sin redirigir.
2. Comprobar con una prueba que `ong_donaciones` no cambia cuando devuelve `null`.
**Verificación:** REQ-08-01, 08-02.

### TAREA B · Anuncios de estado consistentes
**Estado previo (T20):** `estado.js` existe y lo usan el listado de donantes, el historial y el detalle. No hay copia local de `anunciar` ni bloques `role="status"` con texto.
**Archivos:** ninguno si la comprobación lo confirma.
1. Verificar con `grep` y en el navegador los criterios REQ-08-03 a 08-05.
**Verificación:** REQ-08-03 a 08-05. Se informa de lo que falte, si algo falta.

### TAREA C · NIF en el formulario de edición
**Estado previo (T21):** el NIF aparece enmascarado con un botón "Modificar NIF" que sustituye el bloque por un campo de texto. Falta el campo de solo lectura, el botón "Mostrar NIF" con `aria-pressed`, volver a ocultar y el anuncio de estado.
**Archivos:** `src/js/views/donantes.js`, `src/css/main.css` (solo si hace falta).
1. Campo `readonly` con el NIF enmascarado; el NIF real en una variable del módulo, nunca en el DOM mientras está oculto.
2. Botón "Mostrar NIF" con etiqueta fija y `aria-pressed`. Al activarlo, el campo pasa a editable con el NIF completo; al desactivarlo, se guarda lo escrito en la variable y se vuelve a enmascarar.
3. Región `role="status"` en el formulario (reutilizando `estado.js`) con "NIF visible." / "NIF oculto.".
4. `gestionarEnvio` usa el NIF de la variable cuando está oculto y lo valida siempre. Si está oculto y es inválido, lo muestra y lleva el foco al campo.
5. Eliminar `bloqueNifOculto`, la lógica de "Modificar NIF" y el parámetro `nifOriginal` si quedan sin uso.
**Verificación:** REQ-08-06 a 08-10.

## TAREA 23 · Certificado conforme al art. 24.3 de la Ley 49/2002
**Archivos:** `data/entidad.json`, `src/js/views/certificado.js`, `src/js/store.js`, `src/js/constantes.js`, `tests/certificado.test.mjs` (nuevo), `tests/store.test.mjs`, `tests/datos.test.mjs`, `.kiro/specs/requirements.md` (REQ-04-01), `.kiro/specs/design.md` (sección 4).
1. Añadir `destino_donativos` (ficticio) a `entidad.json`.
2. Extraer de `renderCertificado` una función pura exportada que genera el HTML del certificado a partir de entidad, donante, donación y fecha de emisión.
3. Mención de entidad beneficiaria con el artículo 16; destino del donativo en sección propia; irrevocabilidad con la salvedad de las normas imperativas civiles. Mensaje `role="alert"` si falta el destino.
4. `VERSION_ESQUEMA = 3` y migración idempotente que recarga `ong_entidad` desde `data/entidad.json`.
5. Pruebas: cada extremo (a, b, c, e, f), artículo 16, destino; migración 2→3; `entidad.json` con `destino_donativos`.
6. Actualizar REQ-04-01 y `design.md` sección 4 (incluida la no aplicación del extremo d).
**Verificación:** REQ-08-11 a 08-15.

## TAREA 24 · Coherencia de las especificaciones
**Archivos:** `.kiro/specs/requirements.md`, `tasks.md`, `design.md`.
1. REQ-02-02 y REQ-02-03: confirmación de lectura en lugar de consentimiento, con la base jurídica de ejecución de la relación y obligación legal.
2. `tasks.md` T6 (casilla y criterio de verificación) en el mismo sentido.
3. Títulos y cabeceras de versión: fases 1 a 4, sin "Núcleo Obligatorio".
4. `design.md` 2.2: la precarga la hace `initStore()` en `store.js`. Además se corrige lo que quede obsoleto en el árbol de carpetas y en el modelo de datos (por ejemplo `print.css`, que no existe, y los módulos `constantes.js`, `legal.js`, `estado.js` y `tests/`).
**Verificación:** REQ-08-16, con `grep` de "consentimiento" y "Núcleo" en las especificaciones.

## TAREA 25 · Fecha de consentimiento migrada
**Archivos:** `src/js/constantes.js`, `src/js/store.js`, `src/js/views/donantes.js`, `src/js/consentimiento.js` (nuevo, funciones puras), `tests/consentimiento.test.mjs` (nuevo), `.kiro/specs/requirements.md` (REQ-06-14).
1. Constante única para `"anterior-a-1.0"`, usada por la migración y la vista.
2. Función pura que devuelve el texto del consentimiento: solo fecha y la indicación de aproximada cuando la versión es la migrada; fecha y hora en los demás casos.
3. El detalle del donante usa esa función.
4. Actualizar REQ-06-14 y las pruebas de migración.
**Verificación:** REQ-08-17, 08-18.

## TAREA 26 · Cambio de versión de la política
**Archivos:** `src/js/consentimiento.js`, `src/js/views/donantes.js`, `tests/consentimiento.test.mjs`.
1. Función pura que decide si hay que avisar y devuelve el texto "El donante aceptó la versión X; la vigente es Y".
2. El detalle muestra el aviso informativo en una región `role="status"`. Sin flujo de nueva aceptación.
3. Pruebas: versión vigente, versión distinta y consentimiento migrado.
**Verificación:** REQ-08-19, 08-20.

## TAREA 27 · Verificación jurídica restante
**Archivos:** `docs/politica-privacidad.md` (solo si hay diferencias).
1. Contrastar con EUR-Lex los arts. 6.1.b, 6.1.c y 17.3.b del RGPD y lo que cita la política.
2. Contrastar con el BOE la orden que aprueba el modelo 182 y citarla en la política si procede.
3. Reportar las diferencias y corregir el texto. Mantener el aviso "texto orientativo, no asesoramiento jurídico".
**Verificación:** REQ-08-21, 08-22. La revisión por un profesional queda fuera del alcance.

## TAREA 28 · Recorrido manual guiado
**Archivo:** `Readme.md`.
1. Guía breve con pasos y resultado esperado: NVDA, impresión (Ctrl+P y "Guardar como PDF"), recorrido solo con teclado y vista a 320 px de las tablas con `.btn-sm`.
2. Casillas sin marcar hasta que una persona las ejecute.
**Verificación:** REQ-08-23.

## Resumen de entregas · Fase 4

| Tarea | Requisitos |
|---|---|
| A · Defensa en el almacén | REQ-08-01, 08-02 |
| B · Anuncios de estado | REQ-08-03 a 08-05 |
| C · NIF en edición | REQ-08-06 a 08-10 |
| T23 · Certificado art. 24.3 | REQ-08-11 a 08-15 |
| T24 · Coherencia de specs | REQ-08-16 |
| T25 · Fecha migrada | REQ-08-17, 08-18 |
| T26 · Versión de la política | REQ-08-19, 08-20 |
| T27 · Verificación jurídica | REQ-08-21, 08-22 |
| T28 · Recorrido manual | REQ-08-23 |
| Todas | REQ-08-24 |

---

# Fase 5 · Mejora visual, dinamismo y formalidad (REQ-09)

> Mismas reglas que las fases anteriores: una tarea cada vez con aprobación entre tareas. Al cerrar cada tarea: `node --check` sobre `src/js`, `node --test "tests/*.test.mjs"`, prueba rápida en el navegador (carga sin errores de consola), auditoría con axe-core y Playwright desde una carpeta temporal fuera del repositorio, y cómo comprobarlo a mano. Es un rediseño de presentación: no se tocan datos, textos legales ni la lógica de `store.js`.

## TAREA 29 · Sistema de diseño
**Archivos:** `src/css/main.css`.
1. Redefinir las variables: paleta institucional (azul marino, acento cálido, neutros), tipografía de sistema con escala y pesos, espaciado, radios y sombras suaves.
2. Revisar los contrastes de cada par de colores (texto 4,5:1, controles 3:1).
**Verificación:** REQ-09-01, 09-02. La aplicación se ve con la nueva paleta y axe-core da 0 violaciones.

## TAREA 30 · Cabecera, navegación, pie e iconos
**Archivos:** `src/js/components/iconos.js` (nuevo), `src/js/components/nav.js`, `src/js/components/footer.js`, `src/css/main.css`.
1. Módulo de iconos SVG en línea, decorativos.
2. Cabecera con marca (icono y denominación) y navegación con estado activo claro; a 320 px se reorganiza sin desbordar.
3. Pie en bloques, con los enlaces legales y el aviso.
**Verificación:** REQ-09-03 a 09-05.

## TAREA 31 · Componentes
**Archivos:** `src/css/main.css` y, solo si hace falta el marcado, las vistas (`entidad.js`, `donantes.js`, `donaciones.js`).
1. Tarjetas, botones, tablas, formularios y mensajes con estilo coherente y estados definidos.
2. Mensajes de éxito, aviso y error con icono y texto.
**Verificación:** REQ-09-06.

## TAREA 32 · Dinamismo
**Archivos:** `src/css/main.css`.
1. Transiciones de 150 a 300 ms en botones, enlaces, filas y aparición de vista y mensajes.
2. Bloque `@media (prefers-reduced-motion: reduce)` que anula animaciones y transiciones.
**Verificación:** REQ-09-07, 09-08. Con la preferencia activada no hay movimiento.

## TAREA 33 · Inicio con resumen de actividad
**Archivos:** `src/js/resumen.js` (nuevo, funciones puras), `src/js/views/entidad.js`, `src/css/main.css`, `tests/resumen.test.mjs` (nuevo).
1. Funciones puras: totales, importe del ejercicio en curso y últimas donaciones.
2. El inicio muestra el resumen en tarjetas y debajo la ficha de la entidad actual.
3. Pruebas con datos ficticios y con datos vacíos.
**Verificación:** REQ-09-09, 09-10.

## TAREA 34 · Verificación y no regresión
**Sin archivos nuevos.** Auditoría con axe-core a 320, 480, 768 y 1024 px en todas las vistas, impresión emulada del certificado, flujos completos y limpieza de residuos.
**Verificación:** REQ-09-11 a 09-13.

## Resumen de entregas · Fase 5

| Tarea | Requisitos |
|---|---|
| T29 · Sistema de diseño | REQ-09-01, 09-02 |
| T30 · Cabecera, navegación, pie e iconos | REQ-09-03 a 09-05 |
| T31 · Componentes | REQ-09-06 |
| T32 · Dinamismo | REQ-09-07, 09-08 |
| T33 · Inicio con resumen | REQ-09-09, 09-10 |
| T34 · Verificación | REQ-09-11 a 09-13 |

---

# Fase 6 · Mejoras del reto, impacto social y entregables (REQ-10)

> Hoy es el día del hackatón y la entrega es a las 12:00. El orden es el de prioridad: T35 a T40. Una tarea cada vez, con aprobación entre tareas. T40 solo si queda tiempo. La numeración T29 a T34 es del rediseño visual (Fase 5). Al cerrar cada tarea: `node --check` sobre cada archivo de `src/js`, `node --test "tests/*.test.mjs"`, prueba rápida en navegador (sin errores de consola), auditoría con axe-core y Playwright desde una carpeta temporal fuera del repositorio (que se borra al terminar), comprobación de que no queda código residual ni imports sin usar, datos de demo ficticios, trazabilidad actualizada y README marcado solo con lo verificado. Cada cierre indica cómo comprobarlo a mano (teclado, 320 px y, si procede, lector de pantalla).

## TAREA 35 · Entregables de Kiro y pitch (sin código de la aplicación)
**Archivos:** `docs/pitch.md`, `.kiro/hooks/` (hook), `.kiro/steering/pruebas-y-diseno.md`, `.kiro/skills/` (solo si Kiro lo soporta), `Readme.md`.
1. Guion del pitch de 3 minutos con tiempos y demo guiada con rutas exactas.
2. Hook de ejecución de pruebas al guardar `src/js/**/*.js` y `tests/**/*.mjs`, creado con la herramienta de hooks de Kiro para respetar el formato.
3. Steering de pruebas y diseño, contrastado con el código y el CSS reales.
4. Skill del certificado del art. 24.3 solo si la documentación oficial de Kiro confirma el formato. Si no, se indica y no se crea.
5. Enlaces en el README.
**Verificación:** REQ-10-01 a 10-05.

## TAREA 36 · Certificado anual por donante y ejercicio
**Archivos:** `src/js/historico.js` (nuevo, funciones puras), `src/js/components/certificadoPartes.js` (nuevo, secciones comunes), `src/js/views/certificado.js`, `src/js/views/certificadoAnual.js` (nuevo), `src/js/views/donantes.js`, `src/js/app.js`, `src/css/main.css` (solo si hace falta), `tests/historico.test.mjs` (nuevo), `tests/certificado.test.mjs`.
1. Funciones puras de agrupación por donante y ejercicio.
2. Extraer las secciones comunes (entidad con el artículo 16, donante, destino e irrevocabilidad, firma) de `construirCertificado` y reutilizarlas.
3. Vista del certificado anual y ruta `#/certificado-anual/:donanteId/:ejercicio`.
4. Enlaces por ejercicio en el detalle del donante.
5. Pruebas de agrupación y de los extremos del art. 24.3 en el anual.
**Verificación:** REQ-10-06 a 10-13.

## TAREA 37 · Donaciones periódicas e histórico por donante
**Archivos:** `src/js/constantes.js`, `src/js/store.js`, `src/js/historico.js`, `src/js/views/donaciones.js`, `src/js/views/donantes.js`, `data/donaciones.json`, `data/donantes.json` (solo el donante recurrente), `tests/store.test.mjs`, `tests/historico.test.mjs`, `tests/datos.test.mjs`.
1. Constante con los valores de `periodicidad`.
2. `VERSION_ESQUEMA = 4` y migración idempotente.
3. Selector en el formulario y validación en la vista y en `saveDonacion`.
4. Histórico agrupado por ejercicio y función pura de recurrencia.
5. Datos de demo con donaciones periódicas y un donante recurrente.
**Verificación:** REQ-10-14 a 10-18.

## TAREA 38 · Ficha pública y cuadro de mando de impacto
**Archivos:** `data/entidad.json`, `images/logo-entidad.svg` (nuevo), `src/js/constantes.js`, `src/js/store.js`, `src/js/resumen.js` (nuevo), `src/js/views/entidad.js`, `src/js/views/panel.js` (nuevo), `src/js/components/nav.js`, `src/js/app.js`, `src/css/main.css`, `tests/resumen.test.mjs` (nuevo), `tests/store.test.mjs`, `tests/datos.test.mjs`.
1. Campos nuevos de la entidad y logo SVG propio.
2. `VERSION_ESQUEMA = 5` y migración que recarga la entidad.
3. Ficha con logo, misión y contacto.
4. Función pura `calcularPanel`, vista `#/panel` con gráfico de barras y tabla de datos.
5. "Panel" en la navegación.
**Verificación:** REQ-10-19 a 10-25.

## TAREA 39 · Correcciones técnicas pendientes
**Archivos:** `src/js/format.js`, `src/js/nif.js` (nuevo), `src/js/components/botonNif.js` (nuevo), `src/js/store.js`, `src/js/views/certificado.js`, `src/js/views/donaciones.js`, `src/js/views/donantes.js`, `tests/format.test.mjs` (nuevo), `tests/nif.test.mjs` (nuevo), `tests/datos.test.mjs`, `.kiro/specs/requirements.md` (REQ-02-04).
1. `hoyIso()` única en `format.js`, usada en los tres sitios.
2. Validación de la letra de control de DNI y NIE y uso en alta y edición.
3. Función compartida del botón "Mostrar NIF".
4. Actualizar REQ-02-04.
**Verificación:** REQ-10-26 a 10-28.

## TAREA 40 · Extras de accesibilidad (solo si queda tiempo)
**Archivos:** `src/js/components/vozAlta.js` (nuevo), `src/js/views/certificado.js`, `src/js/views/certificadoAnual.js`, `src/css/main.css`, `Readme.md`.
1. Botón "Leer en voz alta" con `speechSynthesis`, estado accesible y sin romper la impresión.
2. Estilos `prefers-contrast: more` (y `prefers-reduced-motion` si no está hecho).
3. Comprobación manual de la ampliación al 200 % en el README, sin marcar.
**Verificación:** REQ-10-29 a 10-31.

## TAREA 41 · Exportación de datos para el modelo 182
**Archivos:** `src/js/modelo182.js` (nuevo, funciones puras), `src/js/views/modelo182.js` (nuevo), `src/js/components/nav.js`, `src/js/app.js`, `src/css/main.css` (solo si hace falta), `tests/modelo182.test.mjs` (nuevo), `Readme.md`, `docs/pitch.md`.
1. Contrastar con la normativa qué datos exige la declaración (art. 6.2 del RD 1270/2003).
2. Función pura que prepara las filas por donante y ejercicio, y función pura que genera el CSV con neutralización de fórmulas.
3. Vista `#/modelo-182/:ejercicio` con tabla, total, aviso de alcance y descarga.
4. Enlace en la navegación.
5. README: limitación del fichero oficial de ancho fijo y siguiente paso.
**Verificación:** REQ-10-33 a 10-39. Orden recomendado de las tareas de la fase 6: T36, T37, T38, T41, T39 y T40.

## Resumen de entregas · Fase 6

| Tarea | Requisitos |
|---|---|
| T35 · Entregables y pitch | REQ-10-01 a 10-05 |
| T36 · Certificado anual | REQ-10-06 a 10-13 |
| T37 · Periódicas e histórico | REQ-10-14 a 10-18 |
| T38 · Ficha y panel | REQ-10-19 a 10-25 |
| T39 · Correcciones técnicas | REQ-10-26 a 10-28 |
| T40 · Extras de accesibilidad | REQ-10-29 a 10-31 |
| T41 · Modelo 182 | REQ-10-33 a 10-39 |
