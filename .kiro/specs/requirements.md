# Requisitos
## Gestión de Donaciones ONG (Ley 49/2002)

> Versión 1.3 · Fases 1 a 4  
> Formato: User Stories con criterios de aceptación (Gherkin simplificado)

---

## REQ-01 · Ficha de la Entidad

**Como** responsable de la ONG,  
**quiero** ver los datos de mi entidad en la aplicación,  
**para** que quede constancia de que está acogida al régimen fiscal de la Ley 49/2002.

### Criterios de aceptación

- **REQ-01-01** La ficha muestra: Denominación social, NIF y la mención literal "Entidad acogida al régimen fiscal de mecenazgo previsto en la Ley 49/2002, de 23 de diciembre, de Régimen Fiscal de las Entidades sin Fines Lucrativos y de los Incentivos Fiscales al Mecenazgo".
- **REQ-01-02** Los datos se cargan desde `data/entidad.json` al arrancar la aplicación.
- **REQ-01-03** La ficha es visible desde la navegación principal.

---

## REQ-02 · Alta y Gestión de Donantes

**Como** responsable de la ONG,  
**quiero** registrar nuevos donantes con sus datos fiscales y la información de protección de datos,  
**para** poder emitir certificados fiscales válidos.

### Criterios de aceptación

- **REQ-02-01** El formulario de alta contiene los campos: Nombre y apellidos (o Razón social), NIF, Domicilio fiscal (calle, número, CP, municipio, provincia).
- **REQ-02-02** El formulario incluye un bloque de información básica de protección de datos (responsable, finalidad, derechos) y una casilla de confirmación de lectura de esa información, desmarcada por defecto y obligatoria para guardar. La base jurídica del tratamiento es la ejecución de la relación de donación y la obligación legal (art. 6.1.b y 6.1.c RGPD), no el consentimiento.
- **REQ-02-03** Todos los campos son obligatorios. Si falta alguno o la lectura de la información no está confirmada, el formulario muestra un mensaje de error descriptivo y no se guarda.
- **REQ-02-04** El NIF se valida con el formato español (8 dígitos + letra para personas físicas; letra + 7 dígitos + letra/dígito para jurídicas). Se rechaza cualquier NIF que coincida con los formatos de prueba bloqueados (`00000000T`, etc.) si se indica en la implementación.
- **REQ-02-05** El listado de donantes muestra: nombre, NIF (parcialmente enmascarado en la vista de lista) y fecha de alta.
- **REQ-02-06** Desde el listado se puede acceder al detalle completo de cada donante y a sus donaciones asociadas.
- **REQ-02-07** Los datos se persisten en `localStorage`.
- **REQ-02-08** La aplicación se precarga con al menos 5 donantes sintéticos desde `data/donantes.json`.

---

## REQ-03 · Registro de Donaciones

**Como** responsable de la ONG,  
**quiero** registrar una donación en dinero asociada a un donante,  
**para** tener el historial de donaciones y poder emitir certificados.

### Criterios de aceptación

- **REQ-03-01** El formulario de nueva donación contiene: selección del donante (desde los registrados), fecha, importe en euros y forma de pago (transferencia bancaria, tarjeta de crédito/débito, domiciliación bancaria, efectivo).
- **REQ-03-02** Todos los campos son obligatorios. El importe debe ser un número positivo mayor que 0. La fecha no puede ser futura.
- **REQ-03-03** Una vez guardada, la donación aparece en el historial general y en el detalle del donante.
- **REQ-03-04** Los datos se persisten en `localStorage`.
- **REQ-03-05** La aplicación se precarga con al menos 8 donaciones sintéticas desde `data/donaciones.json`.
- **REQ-03-06** El historial general muestra: donante, fecha, importe y forma de pago, con la opción de acceder al certificado individual desde cada fila.

---

## REQ-04 · Certificado Individual Imprimible (Art. 24 Ley 49/2002)

**Como** donante o como responsable de la ONG,  
**quiero** obtener un certificado imprimible de una donación concreta,  
**para** acreditar la donación ante la Agencia Tributaria y aplicar la deducción en el IRPF.

### Criterios de aceptación

- **REQ-04-01** El certificado incluye todos los extremos del art. 24.3 de la Ley 49/2002 que aplican a un donativo en dinero (los mismos que recoge el art. 6.1 del Real Decreto 1270/2003):
  - (a) Identificación completa de la entidad (denominación, NIF y domicilio) y del donante (nombre o razón social, NIF y domicilio fiscal).
  - (b) Mención expresa de que la entidad está incluida entre las entidades beneficiarias del mecenazgo reguladas en el **artículo 16** de la Ley 49/2002.
  - (c) Fecha exacta e importe exacto de la donación en euros (formato `#.##0,00 €`). Se añade la forma de pago.
  - (e) Destino que la entidad dará a lo donado en el cumplimiento de su finalidad específica (campo `destino_donativos` de la entidad).
  - (f) Mención expresa del carácter irrevocable, puro y simple de la donación, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones.
  - El extremo (d) (documento que acredite la entrega del bien) solo se exige en donativos no dinerarios y no se incluye.
- **REQ-04-02** El certificado tiene una vista limpia (`#/certificado/:id`) que, al imprimir (`@media print`), oculta toda la navegación, botones y pie de página de la app, y muestra únicamente el contenido del certificado con tipografía legible (mínimo 11pt en papel).
- **REQ-04-03** El botón "Imprimir / Guardar como PDF" llama a `window.print()`.
- **REQ-04-04** El certificado incluye un número de certificado único (generado de forma determinista a partir del ID de la donación).
- **REQ-04-05** El certificado puede generarse desde el historial de donaciones y desde el detalle del donante.

---

## REQ-05 · Cumplimiento Transversal

### Criterios de aceptación

- **REQ-05-01** El pie de página aparece en todas las vistas (incluida la vista de certificado en pantalla) con enlaces a "Aviso Legal" y "Política de Privacidad". Ambos se muestran en un modal o vista dedicada e indican expresamente que son textos orientativos.
- **REQ-05-02** El atributo `lang="es"` está presente en la etiqueta `<html>`.
- **REQ-05-03** Todos los `<input>`, `<select>` y `<textarea>` tienen `<label for="...">` asociado.
- **REQ-05-04** El contraste entre texto y fondo es ≥ 4,5:1 en todo el interfaz.
- **REQ-05-05** Todos los elementos interactivos son alcanzables y operables con teclado (Tab, Enter, Espacio) y tienen `:focus-visible` visible.
- **REQ-05-06** Las imágenes funcionales tienen `alt` descriptivo; los iconos decorativos tienen `aria-hidden="true"`.
- **REQ-05-07** El diseño es funcional desde 320 px sin desplazamiento horizontal. Los botones tienen área táctil de al menos 44×44 px.
- **REQ-05-08** Todos los datos de demo (nombres, NIF, direcciones) son ficticios. Ningún archivo contiene datos personales reales, contraseñas ni claves API.

---

## REQ-06 · Protección de datos reforzada

> Versión 1.1 · Fase 2. Origen: revisión de protección de datos (RGPD, LOPDGDD, LSSI). Los textos legales son orientativos y no constituyen asesoramiento jurídico.

**Como** responsable de la ONG,
**quiero** que la aplicación trate los datos de los donantes conforme a RGPD, LOPDGDD y LSSI,
**para** informar con coherencia, acreditar la información entregada y atender el ejercicio de derechos.

### REQ-06-A · Textos legales coherentes

- **REQ-06-01** La política de privacidad y el bloque de información básica del formulario de donantes citan la misma base jurídica: ejecución de la relación jurídica de donación (art. 6.1.b RGPD) y obligación legal (art. 6.1.c RGPD; Ley 49/2002 y normativa tributaria y contable). Ningún texto presenta el consentimiento como base del tratamiento de los datos de la donación.
- **REQ-06-02** Ambos textos indican que el consentimiento solo aplicaría a comunicaciones opcionales y que la aplicación no envía ninguna.
- **REQ-06-03** La casilla del formulario sigue desmarcada por defecto y es obligatoria. Su etiqueta dice que la persona ha leído la información de protección de datos, no que consiente el tratamiento.
- **REQ-06-04** La política incluye: derecho a retirar el consentimiento (para comunicaciones opcionales), contacto ficticio del Delegado de Protección de Datos, procedencia de los datos (facilitados por la propia persona donante), ausencia de decisiones automatizadas y elaboración de perfiles, y la AEAT como destinataria por obligación legal (certificados y modelo 182).
- **REQ-06-05** Los plazos de conservación citan la normativa aplicable y aclaran que las donaciones y los certificados se conservan durante el plazo legal.
- **REQ-06-06** Todos los textos legales conservan el aviso "texto orientativo, no asesoramiento jurídico".
- **REQ-06-07** El aviso legal incluye los datos de inscripción registral exigidos por el art. 10 LSSI. El valor coincide literalmente con `inscripcion_registro` de `data/entidad.json`.

### REQ-06-B · Acceso a la política desde el alta

- **REQ-06-08** En el bloque de información básica, "Política de Privacidad" es un enlace (`<a>`) que abre el modal existente con la política completa. Es operable con teclado y su nombre accesible es claro.
- **REQ-06-09** La función `mostrarTextoLegal` vive en un módulo compartido y la usan el pie de página y el formulario. No queda ninguna copia duplicada.

### REQ-06-C · Registro de la confirmación de lectura

- **REQ-06-10** El campo `consentimiento_rgpd` (nombre mantenido por compatibilidad: registra la confirmación de lectura de la información de protección de datos, no una base jurídica) pasa de `true` a `{ aceptado, fecha, version_politica }`. `fecha` es ISO 8601 con hora. `version_politica` toma su valor de la constante `VERSION_POLITICA`.
- **REQ-06-11** `VERSION_POLITICA` se define en un único módulo y la política la muestra sin repetir el literal.
- **REQ-06-12** `data/donantes.json` usa la nueva estructura con datos ficticios.
- **REQ-06-13** El almacenamiento tiene una versión de esquema. Al arrancar, una migración convierte los datos antiguos (`consentimiento_rgpd: true`) a la estructura nueva sin perder donantes ni donaciones. Si el valor antiguo es `true`, queda `aceptado: true`, `fecha` a partir de `fecha_alta` y `version_politica: "anterior-a-1.0"`. La migración es idempotente.
- **REQ-06-14** El detalle del donante muestra la versión de la política y la fecha de aceptación. Si el registro procede de la migración (`version_politica` igual a `"anterior-a-1.0"`), muestra solo la fecha, sin hora, con la indicación "fecha aproximada, registrada antes del control de versiones" (ver REQ-08-17).

### REQ-06-D · Ejercicio de derechos desde la aplicación

- **REQ-06-15** (Acceso y portabilidad) El detalle ofrece el botón "Exportar datos del donante". Descarga un JSON (`donante-{id}.json`) con los datos personales y las donaciones del donante, y anuncia el resultado en una región `role="status"`.
- **REQ-06-16** (Rectificación) El detalle ofrece "Editar donante". El formulario reutiliza las validaciones del alta (campos obligatorios y formato de NIF) y conserva `id`, `fecha_alta` y `consentimiento_rgpd`. Los errores se asocian a cada campo con `aria-describedby`.
- **REQ-06-17** (Supresión) El botón "Eliminar donante" abre un modal accesible de confirmación (`role="alertdialog"`, foco atrapado, Escape cancela, foco inicial en "Cancelar").
- **REQ-06-18** Si el donante no tiene donaciones, se elimina de `localStorage` y se redirige al listado con un mensaje `role="status"`.
- **REQ-06-19** Si tiene donaciones, no se elimina. Se explica que deben conservarse por obligación legal (art. 17.3.b RGPD) y que el tratamiento queda limitado. El donante queda marcado con `tratamiento_limitado` (con fecha). Mientras esté marcado, no se puede editar ni registrar nuevas donaciones para él. Sus donaciones y certificados siguen consultables.
- **REQ-06-20** Exportar, editar y eliminar funcionan solo con teclado. Todos los mensajes de estado usan `role="status"`. Los botones miden al menos 44×44 px.

### REQ-06-E · Minimización de exposición del NIF

- **REQ-06-21** El detalle del donante muestra el NIF enmascarado por defecto, con un botón "Mostrar NIF" con `aria-pressed="false"`. Al activarlo pasa a `aria-pressed="true"` y se muestra el NIF completo. La etiqueta no cambia, para no duplicar el estado que ya comunica `aria-pressed`. El cambio se anuncia con `role="status"` ("NIF visible." / "NIF oculto.").
- **REQ-06-22** El NIF completo solo aparece sin acción del usuario en el certificado (art. 24 Ley 49/2002). No aparece completo en listados, selectores, en el detalle por defecto ni en mensajes de estado.
- **REQ-06-23** No hay login ni contraseñas en el repositorio.

### REQ-06-F · Documentación

- **REQ-06-24** El `Readme.md` conserva el briefing del reto y añade al principio: instrucciones para arrancar en local, sección "Protección de datos" (datos tratados, medidas, derechos implementados, limitaciones) y lista de comprobación de accesibilidad y responsive.
- **REQ-06-25** El README documenta la limitación de seguridad (sin autenticación, datos en el navegador, solo válido para demo con datos ficticios) y lo necesario en producción: autenticación, control de acceso, backend, cifrado en tránsito y en reposo.

### Trazabilidad requisito → tarea

| Requisito | Tarea |
|---|---|
| REQ-06-01 a 06-06 | T10 |
| REQ-06-07 | T11 |
| REQ-06-08, 06-09 | T12 |
| REQ-06-10 a 06-14 | T13 |
| REQ-06-15 a 06-20 | T14 |
| REQ-06-21 a 06-23 | T15 |
| REQ-06-24, 06-25 | T16 |

---

## REQ-07 · Correcciones y verificación (Fase 3)

> Origen: revisión de la fase 2. Mejora la coherencia de las especificaciones, la integridad de los datos y la verificabilidad.

- **REQ-07-01** Las especificaciones no se contradicen con el esquema de datos vigente: `design.md`, `tasks.md` y `requirements.md` describen `consentimiento_rgpd` como objeto, la ruta del certificado es `#/certificado/:id` y las cabeceras indican la fase actual.
- **REQ-07-02** `saveDonacion` no registra donaciones de un donante inexistente o con `tratamiento_limitado`. Devuelve `null` y la vista muestra un mensaje de error asociado al campo Donante.
- **REQ-07-03** El repositorio incluye pruebas ejecutables con `node --test` y sin dependencias, en `tests/`. Cubren: migración de esquema (idempotente, conserva donaciones), `saveDonante`, `updateDonante`, `suprimirDonante` (con y sin donaciones), `saveDonacion` con donante limitado, coherencia de `inscripcion_registro` con `docs/aviso-legal.md` y estructura de `data/donantes.json`.
- **REQ-07-04** Una única función `anunciar` (módulo compartido) escribe los mensajes de estado en una región `role="status"` presente en el DOM antes del texto. La usan el listado de donantes, el historial de donaciones y el detalle del donante.
- **REQ-07-05** *(sustituido por REQ-08-06 a REQ-08-10)* En el formulario de edición el NIF no se muestra por defecto: aparece enmascarado con un botón "Modificar NIF" que revela el campo. Si no se revela, el NIF se conserva sin cambios al guardar.
- **REQ-07-06** La política de privacidad cita los plazos de conservación conforme al texto vigente del BOE (art. 30 del Código de Comercio; arts. 66 y 70 de la Ley 58/2003; art. 32 LOPDGDD).
- **REQ-07-07** El README distingue las casillas verificadas de las que requieren prueba manual (lector de pantalla e impresión real), explica cómo ejecutar las pruebas e indica que los textos legales requieren revisión profesional.

### Trazabilidad requisito → tarea

| Requisito | Tarea |
|---|---|
| REQ-07-01 | T17 |
| REQ-07-02 | T18 |
| REQ-07-03 | T19 |
| REQ-07-04 | T20 |
| REQ-07-05 | T21 |
| REQ-07-06, 07-07 | T22 |

---

## REQ-08 · Cumplimiento del certificado, coherencia y huecos abiertos (Fase 4)

> Origen: revisión de las fases 1 a 3. Los textos legales siguen siendo orientativos y su revisión jurídica la hace una persona.

### REQ-08-A · Defensa en el almacén (consolida REQ-07-02)

- **REQ-08-01** `saveDonacion` devuelve `null` y no escribe nada en `localStorage` si el donante indicado no existe o tiene `tratamiento_limitado`. Una prueba en `tests/` comprueba que el contenido de `ong_donaciones` no cambia.
- **REQ-08-02** En el formulario de nueva donación, si `saveDonacion` devuelve `null`, la vista muestra un mensaje de error en un elemento con `role="alert"`, conserva los valores escritos y no redirige.

### REQ-08-B · Anuncios de estado consistentes (consolida REQ-07-04)

- **REQ-08-03** `anunciar` y `REGION_ESTADO` se definen una sola vez, en `src/js/components/estado.js`. Ninguna vista tiene una copia local.
- **REQ-08-04** El listado de donantes, el historial de donaciones y el detalle del donante incluyen la región `role="status"` vacía en el DOM antes de recibir texto. Los avisos de redirección ("Donante guardado correctamente.", etc.) se escriben en esa región. Ninguna de esas vistas contiene un `role="status"` con el texto ya escrito.
- **REQ-08-05** El mensaje anunciado es visible para todos los usuarios (no solo para lectores de pantalla) y tiene contraste de al menos 4,5:1.

### REQ-08-C · NIF en el formulario de edición (sustituye a REQ-07-05)

- **REQ-08-06** El formulario de edición muestra el NIF enmascarado en un campo de solo lectura (`readonly`) con su `<label>`. El NIF real no está en el DOM mientras está oculto: ni en el atributo `value`, ni en `data-*`, ni en el texto. Se guarda en una variable del módulo.
- **REQ-08-07** Un botón "Mostrar NIF" con `aria-pressed` y etiqueta fija controla la visibilidad. Al activarlo, el campo muestra el NIF completo y es editable. Al desactivarlo, vuelve a mostrarse enmascarado y de solo lectura, sin perder lo que la persona haya escrito.
- **REQ-08-08** El cambio se anuncia en una región `role="status"` presente en el formulario: "NIF visible." / "NIF oculto.". Los mensajes no incluyen el NIF.
- **REQ-08-09** Al guardar, si el NIF no se ha modificado, se conserva el original (nunca el valor enmascarado). Si se ha modificado, se valida con el mismo formato que el alta (`RE_NIF`). Si el NIF oculto no es válido, el formulario lo muestra, asocia el error al campo con `aria-describedby` y lleva el foco a él.
- **REQ-08-10** El resto de validaciones y el comportamiento del formulario de edición no cambian. Con tratamiento limitado, la edición sigue bloqueada.

### REQ-08-D · Certificado conforme al art. 24.3 de la Ley 49/2002 (T23)

> Contraste con el BOE: el contenido de la certificación está en el art. 24.3 de la Ley 49/2002 y en el **art. 6.1** del Real Decreto 1270/2003 (el art. 4 del reglamento regula la acreditación para la exclusión de retenciones y no afecta al certificado). Ambos coinciden en los extremos a, b, c, d, e y f. El extremo d (documento que acredite la entrega del bien) solo se exige en donaciones no dinerarias y no procede aquí, porque la aplicación solo gestiona donaciones en dinero.

- **REQ-08-11** El certificado de un donativo dinerario incluye todos los extremos aplicables del art. 24.3:
  - (a) NIF y datos de identificación del donante y de la entidad.
  - (b) Mención expresa de que la entidad está incluida entre las reguladas en el **artículo 16** de la Ley 49/2002.
  - (c) Fecha e importe del donativo.
  - (e) Destino que la entidad dará a lo donado en el cumplimiento de su finalidad específica.
  - (f) Mención expresa del carácter irrevocable de la donación, **sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones**.
- **REQ-08-12** `data/entidad.json` incluye `destino_donativos` (texto ficticio). El certificado lo muestra en una sección propia. Si el campo falta o está vacío, el certificado no se genera y muestra un mensaje de error con `role="alert"`.
- **REQ-08-13** La versión de esquema pasa a 3. Una migración idempotente vuelve a cargar `ong_entidad` desde `data/entidad.json` en los navegadores con datos de una versión anterior, sin tocar donantes ni donaciones.
- **REQ-08-14** La generación del HTML del certificado es una función pura exportada (sin acceso al DOM), para poder probarla en `tests/`. La prueba comprueba cada extremo (a, b, c, e, f), que el artículo 16 se cita y que `destino_donativos` aparece.
- **REQ-08-15** REQ-04-01 y `design.md` sección 4 reflejan los campos añadidos y la no aplicación del extremo (d).

### REQ-08-E · Coherencia de las especificaciones (T24)

- **REQ-08-16** Las especificaciones describen el comportamiento real:
  - La casilla del alta es una confirmación de lectura de la información de protección de datos, no un consentimiento (REQ-02-02, REQ-02-03, `tasks.md` T6 y su criterio de verificación). La base jurídica es la ejecución de la relación de donación y la obligación legal (art. 6.1.b y 6.1.c RGPD).
  - Los títulos y las cabeceras de versión de los tres documentos cubren las fases 1 a 4 y no dicen "Núcleo Obligatorio".
  - `design.md` sección 2.2 atribuye la precarga a `initStore()` en `store.js`, no a `app.js`.
  - Un `grep` de "consentimiento" en las especificaciones solo devuelve usos correctos: el campo de datos `consentimiento_rgpd`, el consentimiento para comunicaciones opcionales y las referencias históricas.

### REQ-08-F · Fecha de consentimiento migrada (T25, ajusta REQ-06-14)

- **REQ-08-17** En el detalle del donante, si `version_politica` es `"anterior-a-1.0"`, se muestra solo la fecha (sin hora) y la indicación "fecha aproximada, registrada antes del control de versiones". En cualquier otro caso se muestran fecha y hora. El literal `"anterior-a-1.0"` se define una sola vez, en `constantes.js`, y lo usan la migración y la vista.
- **REQ-08-18** El texto que describe el consentimiento se obtiene con una función pura (sin DOM) cubierta por pruebas en `tests/`.

### REQ-08-G · Cambio de versión de la política (T26)

- **REQ-08-19** En el detalle del donante, si la versión aceptada es distinta de `VERSION_POLITICA`, se muestra en una región `role="status"` el aviso "El donante aceptó la versión X; la vigente es Y". Es solo informativo: no hay flujo de nueva aceptación.
- **REQ-08-20** La comparación es una función pura cubierta por pruebas en `tests/` con tres casos: versión vigente (sin aviso), versión distinta (aviso) y consentimiento migrado (aviso con `"anterior-a-1.0"`).

### REQ-08-H · Verificación jurídica restante (T27)

- **REQ-08-21** El texto de `docs/politica-privacidad.md` sobre los arts. 6.1.b, 6.1.c y 17.3.b del RGPD coincide con el texto vigente en EUR-Lex. Las diferencias encontradas se reportan y se corrigen.
- **REQ-08-22** La política cita la orden ministerial que aprueba el modelo 182 y su vigencia, contrastada con el BOE, si procede. Se conserva el aviso "texto orientativo, no asesoramiento jurídico".

### REQ-08-I · Guía de prueba manual (T28)

- **REQ-08-23** El `Readme.md` incluye una guía breve de prueba manual con pasos y resultado esperado para: NVDA (botón "Mostrar NIF", mensajes `role="status"`, modal de eliminación y foco al primer error), impresión de `#/certificado/DON001` (Ctrl+P y "Guardar como PDF"), recorrido completo solo con teclado y vista a 320 px de las tablas con botones `.btn-sm` de 44 px. Las casillas quedan sin marcar hasta que una persona las ejecute.

### REQ-08-J · Calidad transversal

- **REQ-08-24** Al cerrar cada tarea: `node --check` sin errores sobre `src/js`, `node --test "tests/*.test.mjs"` en verde, sin código residual ni imports sin usar, y datos de demo ficticios. La auditoría con axe-core y Playwright se hace desde una carpeta temporal fuera del repositorio, que se borra al terminar.

### Trazabilidad requisito → tarea

| Requisito | Tarea |
|---|---|
| REQ-08-01, 08-02 | A |
| REQ-08-03 a 08-05 | B |
| REQ-08-06 a 08-10 | C |
| REQ-08-11 a 08-15 | T23 |
| REQ-08-16 | T24 |
| REQ-08-17, 08-18 | T25 |
| REQ-08-19, 08-20 | T26 |
| REQ-08-21, 08-22 | T27 |
| REQ-08-23 | T28 |
| REQ-08-24 | Todas |
