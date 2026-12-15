# Diseño de Arquitectura
## Gestión de Donaciones ONG (Ley 49/2002)

> Versión 1.5 · Fases 1 a 6 (núcleo, protección de datos reforzada, correcciones, certificado conforme al art. 24.3, mejora visual, y mejoras del reto con impacto social)

---

## 1. Visión General

Aplicación web **100 % front-end**, sin servidor ni base de datos externa. Toda la persistencia usa `localStorage`. Los datos de demo se cargan desde ficheros JSON estáticos en `data/`. No hay dependencias de terceros (sin frameworks JS ni librerías CSS externas).

```
HackatonKiro26-27-RaulyAlvaro/
├── .kiro/
│   ├── steering/
│   │   └── proyecto.md          ← Reglas del proyecto
│   └── specs/
│       ├── requirements.md      ← Requisitos
│       ├── design.md            ← Este archivo
│       └── tasks.md             ← Plan de tareas
├── data/
│   ├── entidad.json             ← Datos de la ONG ficticia
│   ├── donantes.json            ← 5+ donantes sintéticos
│   └── donaciones.json          ← 8+ donaciones sintéticas
├── docs/
│   ├── aviso-legal.md           ← Texto orientativo del aviso legal
│   └── politica-privacidad.md   ← Texto orientativo de la política de privacidad
├── tests/                       ← Pruebas con node --test (ver sección 8.1)
└── src/
    ├── index.html               ← Shell de la SPA (punto de entrada único)
    ├── css/
    │   └── main.css             ← Variables, reset, layout, responsive y @media print
    └── js/
        ├── app.js               ← Arranque: initStore, componentes globales y rutas
        ├── router.js            ← Enrutador hash (#/ruta) sin servidor
        ├── store.js             ← Capa de datos: localStorage, precarga y migración
        ├── constantes.js        ← VERSION_POLITICA y VERSION_ESQUEMA (única fuente)
        ├── format.js            ← Formato de importes, fechas y NIF y escape HTML compartidos
        ├── markdown.js          ← Conversor mínimo de Markdown para los textos legales
        ├── views/
        │   ├── entidad.js       ← Vista: Ficha de la entidad
        │   ├── donantes.js      ← Vista: listado, alta, edición y detalle de donantes
        │   ├── donaciones.js    ← Vista: Historial + formulario de nueva donación
        │   └── certificado.js   ← Vista: Certificado individual imprimible
        └── components/
            ├── nav.js           ← Barra de navegación principal
            ├── footer.js        ← Pie de página con enlaces legales
            ├── legal.js         ← Carga y muestra los textos legales en el modal
            ├── modal.js         ← Modal reutilizable (textos legales, confirmaciones)
            └── estado.js        ← Región role="status" y anunciar()
```

---

## 2. Decisiones de Arquitectura

### 2.1 Enrutamiento por hash

El enrutador escucha el evento `hashchange` y renderiza la vista correspondiente en el `<main id="app-root">` de `index.html`. Rutas definidas:

| Hash | Vista | Descripción |
|---|---|---|
| `#/` | `entidad.js` | Ficha de la entidad (vista de inicio) |
| `#/donantes` | `donantes.js` | Listado de donantes |
| `#/donantes/nuevo` | `donantes.js` | Formulario de alta de donante |
| `#/donantes/:id` | `donantes.js` | Detalle de donante + sus donaciones |
| `#/donantes/:id/editar` | `donantes.js` | Rectificación de los datos del donante |
| `#/donaciones` | `donaciones.js` | Historial de donaciones |
| `#/donaciones/nueva` | `donaciones.js` | Formulario de nueva donación |
| `#/certificado/:id` | `certificado.js` | Certificado individual imprimible |

### 2.2 Capa de datos (`store.js`)

`store.js` expone estas funciones. Las de escritura persisten en `localStorage` y devuelven el registro guardado, o `null` si no procede:

```
getEntidad()          → objeto con los datos de la ONG
getDonantes()         → array de donantes
getDonaciones()       → array de donaciones
saveDonante(datos)    → asigna ID, fecha de alta y registro de la confirmación de lectura, y persiste
updateDonante(id, d)  → rectifica nombre, NIF y domicilio (null si no existe o está limitado)
suprimirDonante(id)   → 'eliminado' | 'limitado' | null (ver sección 7.5)
saveDonacion(don)     → asigna ID y persiste (null si el donante no existe o está limitado)
initStore()           → precarga desde data/ y migra el esquema (ver sección 7.4)
```

**Inicialización:** `app.js` llama a `initStore()` antes de pintar nada. `initStore()` (en `store.js`) comprueba si `localStorage` ya tiene datos. Si no, hace `fetch()` a los tres JSON de `data/` y los escribe en `localStorage`. Esto ocurre una sola vez (primera carga o tras borrar el storage). Si ya los tiene, solo ejecuta la migración de esquema.

### 2.3 Módulos ES (`type="module"`)

Todos los scripts se cargan como ES Modules (`<script type="module" src="js/app.js">`). No se usa ningún bundler: el navegador resuelve los imports directamente. Esto requiere servir los archivos desde un servidor local (ej. `npx serve` o Live Server en VS Code), no abrir `index.html` directamente como `file://`.

### 2.4 Estilos

- `main.css` define las variables CSS del sistema de diseño (colores, tipografía, espaciado) y los estilos de layout con Flexbox/Grid.
- Los estilos `@media print` van dentro de `main.css` (no hay hoja aparte), para evitar una petición HTTP extra. Oculta `<nav>`, `<footer>` y botones; garantiza tipografía ≥ 11pt en papel.

---

## 3. Modelo de Datos

### 3.1 `data/entidad.json`

```json
{
  "denominacion": "Fundación Solidaria Esperanza",
  "nif": "G00000001",
  "domicilio": "Calle Ficticia, 1, 28001 Madrid",
  "regimen_fiscal": "Ley 49/2002, de 23 de diciembre",
  "inscripcion_registro": "Registro de Fundaciones núm. 0000 (ficticio)",
  "destino_donativos": "Los donativos se destinan a los programas de acompañamiento social de la entidad (dato ficticio)."
}
```

### 3.2 `data/donantes.json`

Array de objetos. Cada donante tiene:

```json
{
  "id": "D001",
  "nombre": "Ana García López",
  "nif": "00000001R",
  "domicilio": {
    "calle": "Avenida Inventada, 42, 2.º B",
    "cp": "28080",
    "municipio": "Madrid",
    "provincia": "Madrid"
  },
  "fecha_alta": "2024-01-15",
  "consentimiento_rgpd": {
    "aceptado": true,
    "fecha": "2024-01-15T10:30:00.000Z",
    "version_politica": "1.0"
  }
}
```

Mínimo 5 registros. Todos los NIF siguen el patrón `0000000XY` (ficticios).

### 3.3 `data/donaciones.json`

Array de objetos. Cada donación tiene:

```json
{
  "id": "DON001",
  "donante_id": "D001",
  "fecha": "2024-03-10",
  "importe": 150.00,
  "forma_pago": "transferencia"
}
```

`forma_pago` acepta exactamente: `"transferencia"`, `"tarjeta"`, `"domiciliacion"`, `"efectivo"`.  
Mínimo 8 registros distribuidos entre los donantes.

---

## 4. Certificado (Art. 24 Ley 49/2002)

El número de certificado se genera como `CERT-{AÑO}-{id.padStart(5,'0')}` (ej. `CERT-2024-00001`).

La vista `certificado.js` recibe el ID de donación por la ruta hash (`#/certificado/DON001`), recupera la donación, el donante y la entidad del store, y renderiza el HTML del certificado en `<main>`. El HTML lo genera `construirCertificado({ entidad, donante, donacion, fechaEmision })`, una función pura exportada que no accede al DOM y se prueba en `tests/certificado.test.mjs`. Si la entidad no tiene `destino_donativos`, la vista no genera el certificado y muestra un mensaje con `role="alert"`.

**Estructura del certificado:**

1. Cabecera: título y número de certificado.
2. Entidad beneficiaria: denominación, NIF y domicilio (a) y mención de que está incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002 (b).
3. Persona donante: nombre o razón social, NIF y domicilio fiscal (a).
4. Donación: fecha, importe y forma de pago (c).
5. Destino del donativo (e) y declaración del carácter puro, simple e irrevocable, sin perjuicio de las normas imperativas civiles sobre revocación de donaciones (f).
6. Fecha de emisión y espacio para firma y sello de la entidad.

Los extremos (a) a (f) son los del art. 24.3 de la Ley 49/2002 (art. 6.1 del Real Decreto 1270/2003). El extremo (d) no se incluye (ver sección 8.2).

---

## 5. Componentes Transversales

### `nav.js`
Renderiza la barra de navegación con los enlaces a las tres secciones (Entidad, Donantes y Donaciones). Marca el enlace activo según el hash actual. Se oculta con `display: none` en `@media print`.

### `footer.js`
Renderiza el pie de página con:
- Texto: "© [AÑO] Fundación Solidaria Esperanza · Datos ficticios para demo"
- Enlace "Aviso Legal" → abre `modal.js` con el contenido de `docs/aviso-legal.md` (cargado inline).
- Enlace "Política de Privacidad" → abre `modal.js` con el contenido de `docs/politica-privacidad.md`.
- Texto: "Los textos legales son orientativos y no constituyen asesoramiento jurídico."
Se oculta en `@media print`.

### `modal.js`
Modal accesible: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, foco atrapado dentro mientras está abierto, cierre con Escape y con el botón ×.

---

## 6. Accesibilidad y Responsive (Resumen de implementación)

| Requisito | Implementación |
|---|---|
| `lang="es"` | Atributo en `<html>` de `index.html` |
| Jerarquía de encabezados | `<h1>` por vista, `<h2>` por sección, `<h3>` si hay subsecciones |
| Contraste 4,5:1 | Variables CSS con colores auditados (ej. `#1a1a2e` sobre `#f5f5f5`) |
| Foco visible | `:focus-visible { outline: 3px solid var(--color-foco); }` global |
| Labels en formularios | `<label for="id-campo">` explícito en todos los inputs |
| Alt en imágenes | `alt` descriptivo o `aria-hidden="true"` según tipo |
| Mobile-first 320px | Media queries progresivas; `min-width` breakpoints: 480px, 768px, 1024px |
| Botones 44×44px | `min-height: 44px; min-width: 44px` en la clase `.btn` |
| Sin scroll horizontal | `overflow-x: hidden` en `body`; tablas con `overflow-x: auto` en su contenedor |

---

## 7. Protección de datos reforzada (Fase 2 · REQ-06)

### 7.1 Módulos nuevos y cambios

```
src/js/
├── constantes.js            ← NUEVO: VERSION_POLITICA, VERSION_ESQUEMA (única fuente)
├── store.js                 ← migración de esquema, updateDonante, suprimirDonante
├── components/
│   ├── legal.js             ← NUEVO: TEXTOS_LEGALES y mostrarTextoLegal (compartido)
│   ├── footer.js            ← usa legal.js
│   └── modal.js             ← admite role="alertdialog" para confirmaciones
└── views/donantes.js        ← enlace a política, edición, exportación, supresión, NIF enmascarado
```

Nueva ruta: `#/donantes/:id/editar`.

### 7.2 Base jurídica y textos

| Tratamiento | Base | Referencia |
|---|---|---|
| Registro de la donación y gestión del donante | Ejecución de la relación jurídica de donación | Art. 6.1.b RGPD |
| Certificados, modelo 182, contabilidad | Obligación legal | Art. 6.1.c RGPD; Ley 49/2002; normativa tributaria y contable |
| Comunicaciones opcionales | Consentimiento (no se envía ninguna) | Art. 6.1.a RGPD |

La casilla del alta confirma la lectura de la información. No es la base del tratamiento. `legal.js` sustituye `{{VERSION_POLITICA}}` en el Markdown al renderizarlo, de modo que el literal de la versión solo existe en `constantes.js`. El aviso legal toma `inscripcion_registro` de `entidad.json` y ambos textos deben coincidir literalmente.

### 7.3 Modelo de datos (v2)

```json
{
  "id": "D001",
  "nombre": "Ana García López",
  "nif": "00000001R",
  "domicilio": { "calle": "...", "cp": "28080", "municipio": "Madrid", "provincia": "Madrid" },
  "fecha_alta": "2024-01-15",
  "consentimiento_rgpd": {
    "aceptado": true,
    "fecha": "2024-01-15T10:30:00.000Z",
    "version_politica": "1.0"
  },
  "tratamiento_limitado": { "fecha": "2025-02-01T09:00:00.000Z" }
}
```

El campo `consentimiento_rgpd` conserva su nombre por compatibilidad: registra la confirmación de lectura de la información de protección de datos (la base jurídica del tratamiento es la ejecución de la relación de donación y la obligación legal, no el consentimiento).

`tratamiento_limitado` es opcional y solo existe tras una solicitud de supresión con donaciones asociadas. Es una decisión de diseño: el RGPD no fija el mecanismo técnico.

### 7.4 Versión de esquema y migración

- Clave `ong_version_esquema` en `localStorage`. Valor actual: `VERSION_ESQUEMA = 2`. Ausente equivale a 1.
- `initStore()` ejecuta `migrarEsquema()` antes de cualquier lectura. Si la versión guardada es menor que la actual, recorre los donantes, convierte `consentimiento_rgpd: true` en el objeto nuevo (`fecha` = `fecha_alta` + `T00:00:00.000Z`, `version_politica` = `"anterior-a-1.0"`), y guarda la nueva versión.
- Idempotente: los donantes que ya tienen objeto no se tocan.
- Si la precarga inicial se hace desde los JSON ya en v2, se escribe `ong_version_esquema` directamente.

### 7.5 Ejercicio de derechos

| Derecho | Interfaz | Lógica |
|---|---|---|
| Acceso y portabilidad (arts. 15 y 20) | Botón "Exportar datos del donante" | `Blob` JSON `{ donante, donaciones }` descargado con un enlace temporal. Se revoca la URL del objeto tras la descarga |
| Rectificación (art. 16) | Ruta `#/donantes/:id/editar` | Misma función de validación que el alta. `updateDonante` conserva `id`, `fecha_alta` y `consentimiento_rgpd` |
| Supresión (art. 17) | Botón "Eliminar donante" y modal `alertdialog` | `suprimirDonante` elimina si no hay donaciones. Con donaciones, marca `tratamiento_limitado`. En ambos casos, el modal explica antes el resultado (art. 17.3.b) |

Mensajes en una región `role="status"` del detalle. El modal de confirmación pone el foco inicial en "Cancelar", atrapa el foco, se cierra con Escape y devuelve el foco al botón que lo abrió. Con tratamiento limitado, la vista oculta "Editar donante" y "Nueva donación para este donante", y el formulario de donación excluye ese donante del selector.

### 7.6 NIF

El detalle pinta `enmascararNif(nif)` y un botón con `aria-pressed`. Al alternarlo, la vista actualiza el texto del NIF y `aria-pressed`, y escribe en la región `role="status"` ("NIF visible." / "NIF oculto."). La etiqueta del botón es fija ("Mostrar NIF"): el estado lo comunica `aria-pressed`. El estado no se persiste: al recargar vuelve a enmascarado. El certificado usa el NIF completo por mandato del art. 24 Ley 49/2002.

### 7.7 Seguridad: alcance y límites

La aplicación no implementa autenticación, control de acceso ni cifrado. Los datos viven en el navegador y solo son válidos para demo con datos ficticios. En producción harían falta autenticación, control de acceso por roles, backend, y cifrado en tránsito (TLS) y en reposo. Esto se documenta en el README (T16).

---

## 8. Fase 4 · Certificado, huecos abiertos y coherencia (REQ-08)

### 8.1 Módulos nuevos y cambios

```
src/js/
├── constantes.js            ← + VERSION_POLITICA_MIGRADA ("anterior-a-1.0"), VERSION_ESQUEMA = 3
├── consentimiento.js        ← NUEVO: funciones puras (sin DOM) sobre el consentimiento
├── store.js                 ← migración 2→3 (recarga ong_entidad), usa VERSION_POLITICA_MIGRADA
└── views/
    ├── certificado.js       ← función pura exportada que genera el HTML del certificado
    ├── donaciones.js        ← mensaje role="alert" si saveDonacion devuelve null
    └── donantes.js          ← NIF con campo de solo lectura en la edición; avisos de consentimiento
tests/
├── certificado.test.mjs     ← NUEVO: extremos del art. 24.3
└── consentimiento.test.mjs  ← NUEVO: texto de la fecha y aviso de versión
```

### 8.2 Certificado: contraste con el art. 24.3 de la Ley 49/2002

Fuentes: art. 24.3 de la Ley 49/2002 y art. 6.1 del Real Decreto 1270/2003 (BOE). El art. 4 del reglamento no regula el certificado.

| Extremo | Aplica a donativos en dinero | Dónde aparece en el certificado |
|---|---|---|
| (a) NIF y datos de identificación de donante y entidad | Sí | Secciones "Entidad beneficiaria" y "Persona donante" |
| (b) Mención de estar incluida entre las reguladas en el art. 16 | Sí | Declaración de la sección "Entidad beneficiaria" (antes citaba la ley sin el artículo) |
| (c) Fecha e importe | Sí | Sección "Donación" |
| (d) Documento que acredite la entrega del bien | No: solo donativos no dinerarios | No se añade |
| (e) Destino que dará la entidad al objeto donado | Sí | Nueva sección "Destino del donativo", con `destino_donativos` |
| (f) Carácter irrevocable, sin perjuicio de las normas imperativas civiles sobre revocación | Sí | Declaración de la sección "Destino del donativo" (antes omitía la salvedad) |

`data/entidad.json` gana el campo `destino_donativos`. La función pura del certificado recibe `{ entidad, donante, donacion, fechaEmision }` y devuelve el HTML. `renderCertificado` solo obtiene los datos, escribe el HTML y conecta el botón de imprimir. Así los extremos se prueban en `node --test` sin DOM.

### 8.3 Esquema de datos v3

`VERSION_ESQUEMA` pasa a 3. `ong_entidad` se guardó por primera vez al precargar, así que los navegadores con datos anteriores no tienen `destino_donativos`. La migración 2→3 vuelve a cargar `ong_entidad` desde `data/entidad.json` y no toca donantes ni donaciones. La migración es idempotente y `initStore` la ejecuta antes de leer datos. Como la entidad no se edita desde la aplicación, no se pierde ningún cambio del usuario.

### 8.4 Consentimiento: texto y aviso de versión

`consentimiento.js` exporta dos funciones puras:

| Función | Entrada | Salida |
|---|---|---|
| `describirConsentimiento(consentimiento)` | `{ aceptado, fecha, version_politica }` | Texto de estado, versión y fecha. Si la versión es `VERSION_POLITICA_MIGRADA`, solo la fecha y "fecha aproximada, registrada antes del control de versiones". En otro caso, fecha y hora |
| `avisoVersionPolitica(consentimiento)` | Igual | `null` si la versión coincide con `VERSION_POLITICA`; si no, "El donante aceptó la versión X; la vigente es Y" |

Decisión de diseño: un consentimiento migrado (`"anterior-a-1.0"`) también genera el aviso de versión, porque su versión es distinta de la vigente. Si se prefiere no avisar en ese caso, se excluye en `avisoVersionPolitica`.

El aviso se escribe en la región `role="status"` del detalle con `anunciar`. No hay flujo de nueva aceptación.

### 8.5 NIF en el formulario de edición

- Campo `<input readonly>` con el NIF enmascarado y su `<label for>`. El NIF real vive en una variable del módulo `donantes.js` (`nifEnEdicion`) y no se escribe en ningún atributo mientras está oculto.
- El botón "Mostrar NIF" (etiqueta fija, `aria-pressed`) alterna entre dos estados. Visible: el campo es editable y muestra `nifEnEdicion`. Oculto: se guarda en `nifEnEdicion` lo escrito, el campo vuelve a `readonly` y muestra el valor enmascarado.
- Anuncio con `anunciar` ("NIF visible." / "NIF oculto."). El formulario incluye `REGION_ESTADO`.
- `gestionarEnvio` toma el NIF de `nifEnEdicion` cuando está oculto y de `elements.nif` cuando está visible, y lo valida con `RE_NIF` en ambos casos. Si está oculto y no es válido, muestra el campo y lleva el foco a él.

### 8.6 Error de guardado en el formulario de donación

Un elemento `<p class="form-error" role="alert">` dentro del formulario recibe el mensaje cuando `saveDonacion` devuelve `null`. El formulario no se vuelve a pintar, así que conserva los valores escritos. No hay redirección.

---

## 9. Fase 5 · Mejora visual, dinamismo y formalidad (REQ-09)

### 9.1 Alcance y módulos

Es un cambio de presentación. No se modifican `store.js`, los datos ni los textos legales.

```
src/
├── css/main.css             ← variables, base, componentes, movimiento y @media print
└── js/
    ├── resumen.js           ← NUEVO: funciones puras del resumen de actividad
    ├── components/
    │   ├── iconos.js        ← NUEVO: SVG en línea decorativos (aria-hidden)
    │   ├── nav.js           ← marca con icono y estado activo
    │   └── footer.js        ← pie en bloques
    └── views/entidad.js     ← inicio: resumen de actividad y ficha
tests/resumen.test.mjs       ← NUEVO
```

### 9.2 Sistema de diseño

- **Paleta:** azul marino institucional como primario, un acento cálido discreto (ámbar apagado) para destacar y neutros grisáceos para superficies y bordes. Se definen como variables CSS y se comprueba cada par con la relación de contraste de WCAG (texto 4,5:1, controles 3:1). Los colores de éxito, aviso y error se acompañan siempre de icono y texto.
- **Tipografía:** fuentes del sistema (sin cargar nada externo), escala modular y pesos definidos. Titulares con más peso y espaciado ajustado para un aspecto formal.
- **Profundidad:** sombras suaves en dos niveles y radios moderados.
- **Iconos:** `iconos.js` exporta cadenas SVG por nombre. Todos llevan `aria-hidden="true"` y `focusable="false"`. Un icono nunca sustituye al texto.

### 9.3 Movimiento

- Transiciones de 150 a 300 ms en `color`, `background-color`, `border-color`, `box-shadow`, `transform` y `opacity`.
- La vista aparece con un desvanecimiento breve. Los mensajes de estado entran con `opacity`.
- `@media (prefers-reduced-motion: reduce)` pone `transition-duration` y `animation-duration` a casi cero y elimina `transform` animado. Sin parpadeos ni movimiento continuo.
- Las reglas de `@media print` no cambian y desactivan cualquier animación.

### 9.4 Resumen de actividad en el inicio

`resumen.js` exporta funciones puras que reciben los arrays de donantes y donaciones:

| Función | Salida |
|---|---|
| `calcularResumen(donantes, donaciones, hoy)` | `{ totalDonantes, totalDonaciones, importeTotal, importeEjercicio }` |
| `ultimasDonaciones(donaciones, donantes, n)` | Las `n` donaciones más recientes con el nombre del donante |

`#/` pasa a mostrar el resumen en tarjetas y, debajo, la ficha de la entidad. La ruta y el enlace de navegación (REQ-01-03) se mantienen; la etiqueta del enlace pasa de "Entidad" a "Inicio". Cada cifra lleva su etiqueta en el mismo bloque de texto (nombre accesible). Con datos vacíos se muestra un texto de estado vacío.

---

## 10. Fase 6 · Mejoras del reto, impacto social y entregables (REQ-10)

### 10.1 Módulos, rutas y archivos nuevos

```
.kiro/
├── hooks/                       ← NUEVO: hook de pruebas al guardar
├── steering/pruebas-y-diseno.md ← NUEVO: convenciones de pruebas y diseño
└── skills/                      ← solo si Kiro lo soporta (ver 10.8)
docs/pitch.md                    ← NUEVO: guion del pitch y demo guiada
images/logo-entidad.svg          ← NUEVO: logo propio de la entidad ficticia
src/js/
├── historico.js                 ← NUEVO: funciones puras de ejercicios y recurrencia
├── resumen.js                   ← NUEVO: cálculos del panel y del inicio (único módulo)
├── nif.js                       ← NUEVO: validación de NIF (formato y letra de control)
├── components/
│   ├── certificadoPartes.js     ← NUEVO: secciones comunes de los certificados (HTML puro)
│   ├── botonNif.js              ← NUEVO: lógica compartida del botón "Mostrar NIF"
│   └── vozAlta.js               ← NUEVO (T40): lectura en voz alta
└── views/
    ├── certificadoAnual.js      ← NUEVO: certificado anual
    └── panel.js                 ← NUEVO: cuadro de mando
tests/
├── historico.test.mjs, resumen.test.mjs, nif.test.mjs, format.test.mjs   ← NUEVOS
```

Rutas nuevas:

| Hash | Vista | Descripción |
|---|---|---|
| `#/certificado-anual/:donanteId/:ejercicio` | `certificadoAnual.js` | Certificado anual de un donante en un año natural |
| `#/panel` | `panel.js` | Cuadro de mando de impacto |

### 10.2 Modelo de datos

- **Donación:** `periodicidad` (`"puntual"`, `"mensual"` o `"anual"`). Las donaciones sin el campo se migran a `"puntual"`.
- **Entidad:** `mision` (texto), `contacto` (`{ "correo": "...", "telefono": "..." }`, ficticios) y `logo` (ruta relativa a `src/index.html`, p. ej. `../images/logo-entidad.svg`), además de `destino_donativos`.

Versiones de esquema, en el orden de implementación T37 y T38 (si se invierte el orden, se invierten los números):

| Versión | Migración |
|---|---|
| 4 | `periodicidad = "puntual"` en las donaciones que no la tienen |
| 5 | Recarga de `ong_entidad` desde `data/entidad.json` (mismo patrón que la migración 2→3) |

`migrarEsquema` sigue siendo idempotente y descarga primero lo que necesite antes de escribir, para no dejar datos a medias si falla la red.

### 10.3 Funciones puras

`historico.js` (sin DOM, sin acceso a `localStorage`):

| Función | Entrada → salida |
|---|---|
| `donacionesDelEjercicio(donaciones, donanteId, ejercicio)` | Donaciones del donante en ese año natural, ordenadas por fecha |
| `agruparPorEjercicio(donaciones)` | `[{ ejercicio, donaciones, total }]`, del más reciente al más antiguo; `total` redondeado a céntimos |
| `esDonanteRecurrente(ejercicios, minimo = 3)` | `true` si hay `minimo` ejercicios consecutivos; tolera duplicados y desorden |

`resumen.js` (único módulo para el panel y para el resumen del inicio de REQ-09-09):

| Función | Salida |
|---|---|
| `calcularPanel(donaciones, donantes)` | `{ total, numDonantes, numDonaciones, importeMedio, porFormaPago, porEjercicio }` (ceros, sin `NaN`, si no hay datos) |
| `calcularResumen(...)` / `ultimasDonaciones(...)` | Los del inicio (Fase 5), reutilizando los mismos auxiliares de suma y redondeo |

`nif.js`:

| Función | Salida |
|---|---|
| `validarNif(nif)` | `null` si es válido, o un código de error (`formato` o `letra`) |

DNI: letra = `"TRWAGMYFPDXBNJZSQVHLCKE"[número % 23]`. NIE: se sustituye X, Y, Z por 0, 1, 2 y se aplica el mismo cálculo. Los NIF de empresa (CIF) se validan solo por formato.

Todo cálculo de euros se hace en céntimos enteros y se redondea al formatear, para evitar errores de coma flotante.

### 10.4 Certificados: partes comunes

`certificadoPartes.js` exporta constructores de HTML (sin DOM) para: cabecera, entidad con la mención del artículo 16, donante, destino con la declaración de irrevocabilidad y bloque de firma. `construirCertificado` (individual) y el constructor del anual los componen con su propia sección de donaciones:

| Certificado | Sección de donaciones |
|---|---|
| Individual | Una donación: fecha, importe y forma de pago |
| Anual | Tabla con una fila por donación (fecha, importe y forma de pago) y fila de total |

Número del anual: `CERT-ANUAL-{ejercicio}-{n}`. La tabla tiene `<caption>` y cabeceras con `scope`.

### 10.5 Detalle del donante

El histórico se agrupa por ejercicio con `agruparPorEjercicio`, con un subtotal por ejercicio y un enlace "Certificado anual AAAA" por grupo. El texto "Donante recurrente" se muestra solo si `esDonanteRecurrente` devuelve `true`. El botón "Mostrar NIF" se conecta con `botonNif.js`, igual que en la edición.

### 10.6 Panel

`panel.js` pinta las tarjetas con las cifras, el gráfico y la tabla. El gráfico es de barras horizontales (HTML/CSS: la anchura de cada barra es un porcentaje del máximo). Cada barra lleva su etiqueta y su cifra en texto, así que no depende del color. Se acompaña de una tabla de datos equivalente y el conjunto tiene un nombre accesible resumido. Con barras horizontales se lee bien a 320 px sin desplazamiento.

### 10.7 `hoyIso()` y fechas

`format.js` exporta `hoyIso()` con la fecha local. Las marcas de tiempo completas (`consentimiento_rgpd.fecha`, `tratamiento_limitado.fecha`) siguen siendo instantes en UTC (`toISOString()` completo), porque son momentos y no fechas de calendario.

### 10.8 Entregables de Kiro

- **Hook:** archivo en `.kiro/hooks/`, creado con la herramienta de hooks de Kiro. Evento: archivo guardado. Patrones: `src/js/**/*.js` y `tests/**/*.mjs`. Acción: ejecutar `node --test "tests/*.test.mjs"`.
- **Steering:** `pruebas-y-diseno.md` documenta lo que ya existe en el código, no lo que se desea.
- **Skill:** el formato de skills se confirma en la documentación oficial de Kiro antes de crear nada. Si no se confirma, se informa y no se crea el archivo.
- **Pitch:** `docs/pitch.md` con tiempos por bloque y una tabla de demo: paso, ruta, qué se muestra y qué se dice.

### 10.10 Modelo 182

| Elemento | Diseño |
|---|---|
| Ruta | `#/modelo-182/:ejercicio` (vista `modelo182.js`) |
| `prepararModelo182(donantes, donaciones, ejercicio)` | `{ ejercicio, filas: [{ nif, nombre, numDonaciones, importe }], total }`. Filas ordenadas por NIF, importes sumados en céntimos y redondeados al final. Incluye a los donantes con tratamiento limitado |
| `generarCsv182(modelo)` | Cadena CSV con BOM, `;` como separador, coma decimal y cabecera. Entrecomilla con `"` y duplica las comillas internas. Antepone un apóstrofo a las celdas que empiezan por `=`, `+`, `-` o `@` |
| Descarga | `Blob` con enlace temporal, como `exportarDatos`; se revoca la URL del objeto |
| Privacidad | Pantalla con NIF enmascarado. El archivo lleva el NIF completo, porque la declaración lo exige, y un texto lo advierte |

El fichero oficial de la Agencia Tributaria tiene un diseño de registro de ancho fijo (registro de declarante y registros de declarados, en ISO-8859-1, campos alfanuméricos alineados a la izquierda y numéricos a la derecha rellenos con ceros) publicado solo en PDF. No se genera hasta contrastarlo en una fuente legible. La función `prepararModelo182` es la base común: un futuro generador del fichero oficial se añadiría sin tocarla.

### 10.9 Coordinación con la Fase 5 (rediseño visual)

- `resumen.js` lo crea la primera tarea que lo necesite (T38 del panel o T33 del inicio) y la otra lo amplía. No se duplica lógica.
- La etiqueta de navegación "Inicio" (Fase 5) y "Panel" (T38) se añaden a `nav.js` sin conflicto.
- `prefers-reduced-motion` se implementa en la T32 (Fase 5); T40 solo añade `prefers-contrast`.
- El steering `pruebas-y-diseno.md` documenta la paleta que esté vigente al escribirlo. Si el rediseño cambia después, se actualiza.
