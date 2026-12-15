# Convenciones de pruebas y diseño visual — Gestión de Donaciones ONG

Este documento describe lo que ya existe en el código. Si el código cambia, se actualiza aquí en la misma tarea.

## 1. Pruebas

- **Herramienta:** `node:test` y `node:assert/strict`, sin dependencias. Los archivos viven en `tests/` y se llaman `*.test.mjs`.
- **Ejecución:** `node --test "tests/*.test.mjs"`. Con el glob entre comillas, porque `node --test tests/` falla en Node 22.
- **Comprobación de sintaxis:** `node --check` sobre cada archivo de `src/js`. No detecta imports o exports inexistentes: tras tocar JavaScript, abre la aplicación en el navegador y comprueba que carga sin errores de consola.
- **`localStorage` simulado:** las pruebas de `store.js` definen `globalThis.localStorage` con un `Map` en memoria y `globalThis.fetch` leyendo los JSON de `data/`. Se carga el estado inicial con una función auxiliar y se reinicia en `beforeEach`.
- **Funciones puras sin DOM:** la lógica que se pueda probar (cálculos, agrupaciones, validaciones, generación de HTML como cadena) vive en funciones puras que no tocan `document` ni `localStorage`. Así se prueban con `node --test`. Ejemplos: `construirCertificado`, `describirConsentimiento` y `avisoVersionPolitica`.
- **Datos:** las pruebas usan los datos ficticios de `data/` o datos inventados. Nunca datos reales.
- **Qué se prueba:** toda lógica nueva o modificada de `store.js` y de las funciones puras lleva su prueba. Lo que depende del DOM (vistas) se comprueba en el navegador y con axe-core.
- **Auditoría:** axe-core y Playwright se instalan en una carpeta temporal fuera del repositorio, que se borra al terminar. No se añaden `package.json` ni `node_modules` al proyecto.
- **Hook:** `.kiro/hooks/pruebas-al-guardar.json` ejecuta las pruebas cuando el agente guarda un archivo de `src/js` o de `tests`. Según la documentación de Kiro, los eventos de archivo solo reaccionan a cambios hechos por el agente, no a ediciones manuales.

## 2. Diseño visual

### Paleta (variables CSS de `src/css/main.css`)

| Variable | Valor | Uso |
|---|---|---|
| `--color-primario` | `#1a4a7a` | Cabecera, botones primarios, títulos |
| `--color-primario-h` | `#133a62` | Estado `hover` del primario |
| `--color-secundario` | `#2e7d52` | Acento de éxito |
| `--color-texto` | `#1a1a2e` | Texto principal |
| `--color-texto-suave` | `#4a4a6a` | Texto secundario |
| `--color-fondo` / `--color-superficie` | `#f5f7fa` / `#ffffff` | Fondo y tarjetas |
| `--color-borde` | `#c4cdd8` | Bordes |
| `--color-foco` | `#e07b00` | Contorno de `:focus-visible` |
| `--color-error` / `--color-error-fondo` | `#b91c1c` / `#fef2f2` | Errores |
| `--color-exito` / `--color-exito-fondo` | `#15803d` / `#f0fdf4` | Mensajes de éxito |
| `--color-aviso-fondo` / `--color-aviso-borde` | `#eff6ff` / `#93c5fd` | Avisos informativos |

Todo texto debe tener un contraste de al menos 4,5:1 y los bordes de controles de al menos 3:1 (axe-core comprueba el del texto; el de los bordes se revisa a mano). Un color nunca es el único portador de información.

### Tipografía, espaciado y forma

- **Fuente:** de sistema, `'Segoe UI', system-ui, Arial, sans-serif` (`--fuente-base`). Cifras e identificadores en monoespaciada (`--fuente-mono`). No se carga ninguna fuente externa.
- **Escala:** `--tam-xs` (12 px) a `--tam-2xl` (30 px). Un `<h1>` por vista.
- **Espaciado:** escala de 4 px, `--esp-1` a `--esp-10`.
- **Radios:** `--radio` (6 px) y `--radio-lg` (8 px).

### Componentes existentes (reutilizar antes de crear otros)

| Clase | Uso |
|---|---|
| `.btn`, `.btn-primario`, `.btn-secundario`, `.btn-peligro`, `.btn-sm` | Botones y enlaces con aspecto de botón. Todos miden al menos 44 px de alto |
| `.tarjeta` | Contenedor con borde, fondo blanco y sombra suave |
| `.bloque-destacado`, `.bloque-exito`, `.bloque-error`, `.bloque-rgpd` | Mensajes y bloques informativos |
| `.form-grupo`, `.form-grupo-inline`, `.form-acciones`, `.form-error` | Formularios: etiqueta, campo y error asociados con `aria-describedby` |
| `.tabla-contenedor` | Envuelve las tablas. Hace scroll horizontal dentro de su recuadro y es `position: relative` para recortar los textos ocultos |
| `.td-acciones`, `.seccion-cabecera` | Acciones dentro de una tabla y cabecera de sección |
| `.modal-fondo`, `.modal-caja`, `.modal-cabecera`, `.modal-cuerpo`, `.modal-cerrar` | Modal accesible |
| `.cert-*`, `.certificado-*` | Certificado y su impresión |
| `.visually-hidden` | Texto solo para lectores de pantalla |
| `.texto-nif`, `.importe`, `.vacio`, `.cargando` | Utilidades de texto |

### Reglas

- **Mobile-first:** estilos base para 320 px y `@media (min-width: …)` a 480, 768 y 1024 px. Sin desplazamiento horizontal de la página.
- **Áreas táctiles:** al menos 44×44 px.
- **Foco:** `:focus-visible` con contorno de 3 px en `--color-foco`. No se elimina.
- **Impresión:** el bloque `@media print` de `main.css` oculta navegación, pie y botones, y fija 11 pt como mínimo. No se modifica sin comprobar el certificado en la emulación de impresión.
- **Mensajes de estado:** se escriben con `anunciar()` (`components/estado.js`) en una región `role="status"` que existe vacía antes del texto.
