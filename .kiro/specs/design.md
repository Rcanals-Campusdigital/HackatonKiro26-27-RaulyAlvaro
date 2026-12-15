# Diseño de Arquitectura — Núcleo Obligatorio
## Gestión de Donaciones ONG (Ley 49/2002)

> Versión 1.0 · Fase 1 — Núcleo Obligatorio

---

## 1. Visión General

Aplicación web **100 % front-end**, sin servidor ni base de datos externa. Toda la persistencia usa `localStorage`. Los datos de demo se cargan desde ficheros JSON estáticos en `data/`. No hay dependencias de terceros (sin frameworks JS ni librerías CSS externas).

```
HackatonKiro26-27-RaulyAlvaro/
├── .kiro/
│   ├── steering/
│   │   └── proyecto.md          ← Reglas del proyecto (existente)
│   └── specs/
│       ├── requirements.md      ← Requisitos (este sprint)
│       ├── design.md            ← Este archivo
│       └── tasks.md             ← Plan de tareas
├── data/
│   ├── entidad.json             ← Datos de la ONG ficticia
│   ├── donantes.json            ← 5+ donantes sintéticos
│   └── donaciones.json          ← 8+ donaciones sintéticas
├── docs/
│   ├── aviso-legal.md           ← Texto orientativo del aviso legal
│   └── politica-privacidad.md   ← Texto orientativo de la política de privacidad
└── src/
    ├── index.html               ← Shell de la SPA (punto de entrada único)
    ├── css/
    │   ├── main.css             ← Variables, reset, layout global, responsive
    │   └── print.css            ← Estilos @media print para el certificado
    └── js/
        ├── app.js               ← Arranque: carga datos, inicializa router
        ├── router.js            ← Enrutador hash (#/ruta) sin servidor
        ├── store.js             ← Capa de datos: leer/escribir localStorage
        ├── format.js            ← Formato de importes, fechas y NIF y escape HTML compartidos
        ├── markdown.js          ← Conversor mínimo de Markdown para los textos legales
        ├── views/
        │   ├── entidad.js       ← Vista: Ficha de la entidad
        │   ├── donantes.js      ← Vista: Listado + formulario de alta
        │   ├── donaciones.js    ← Vista: Historial + formulario de nueva donación
        │   └── certificado.js   ← Vista: Certificado individual imprimible
        └── components/
            ├── nav.js           ← Barra de navegación principal
            ├── footer.js        ← Pie de página con enlaces legales
            └── modal.js         ← Modal reutilizable (avisos legales, confirmaciones)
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
| `#/donaciones` | `donaciones.js` | Historial de donaciones |
| `#/donaciones/nueva` | `donaciones.js` | Formulario de nueva donación |
| `#/certificado/:id` | `certificado.js` | Certificado individual imprimible |

### 2.2 Capa de datos (`store.js`)

`store.js` expone cuatro funciones puras sin efectos secundarios adicionales:

```
getEntidad()          → objeto con los datos de la ONG
getDonantes()         → array de donantes
getDonaciones()       → array de donaciones
saveDonante(donante)  → valida, asigna ID, persiste y devuelve el donante
saveDonacion(don)     → valida, asigna ID, persiste y devuelve la donación
```

**Inicialización:** `app.js` comprueba si `localStorage` ya tiene datos. Si no, hace `fetch()` a los tres JSON de `data/` y los escribe en `localStorage`. Esto ocurre una sola vez (primera carga o tras borrar el storage).

### 2.3 Módulos ES (`type="module"`)

Todos los scripts se cargan como ES Modules (`<script type="module" src="js/app.js">`). No se usa ningún bundler: el navegador resuelve los imports directamente. Esto requiere servir los archivos desde un servidor local (ej. `npx serve` o Live Server en VS Code), no abrir `index.html` directamente como `file://`.

### 2.4 Estilos

- `main.css` define las variables CSS del sistema de diseño (colores, tipografía, espaciado) y los estilos de layout con Flexbox/Grid.
- `print.css` se aplica con `@media print` incrustado en `main.css` (no como hoja aparte) para evitar una petición HTTP extra. Oculta `<nav>`, `<footer>` y botones; garantiza tipografía ≥ 11pt en papel.

---

## 3. Modelo de Datos

### 3.1 `data/entidad.json`

```json
{
  "denominacion": "Fundación Solidaria Esperanza",
  "nif": "G00000001",
  "domicilio": "Calle Ficticia, 1, 28001 Madrid",
  "regimen_fiscal": "Ley 49/2002, de 23 de diciembre",
  "inscripcion_registro": "Registro de Fundaciones núm. 0000 (ficticio)"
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
  "consentimiento_rgpd": true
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

La vista `certificado.js` recibe el ID de donación por la ruta hash (`#/certificado/DON001`), recupera la donación y el donante del store, y renderiza el HTML del certificado en `<main>`.

**Estructura del certificado (orden legal):**

1. Cabecera: nombre de la entidad, NIF, domicilio y número de certificado.
2. Mención Ley 49/2002 (texto literal fijo).
3. Datos del donante: nombre, NIF, domicilio fiscal.
4. Datos de la donación: fecha, importe, forma de pago.
5. Declaración de irrevocabilidad (texto literal fijo).
6. Lugar, fecha de emisión y espacio para firma/sello.

---

## 5. Componentes Transversales

### `nav.js`
Renderiza la barra de navegación con los enlaces a las cuatro secciones. Marca el enlace activo según el hash actual. Se oculta con `display: none` en `@media print`.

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
