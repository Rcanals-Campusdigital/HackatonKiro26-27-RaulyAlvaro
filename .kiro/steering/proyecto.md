# Reglas del Proyecto — Gestión de Donaciones ONG (Ley 49/2002)

## 1. Arquitectura y Calidad de Código (Cero código residual)
- **Desarrollo Spec-Driven estrictamente secuencial:** No generes ni modifiques código fuera de la tarea actual aprobada.
- **Cero código residual:** Prohibido dejar archivos de prueba huérfanos, imports sin usar, funciones duplicadas, estilos inline innecesarios o código comentado. Si refactorizas o reemplazas un componente, elimina o sobrescribe el anterior por completo.
- **Stack ligero y autocontenido:** Utiliza HTML5 semántico, CSS3 moderno (variables CSS, Flexbox/Grid) y JavaScript Vanilla modular (ES Modules) con persistencia en `localStorage` precargada con datos sintéticos, sin dependencias pesadas innecesarias.
- **Pruebas:** viven en `tests/` (`node --test "tests/*.test.mjs"`, sin dependencias) y no cuentan como código residual. Toda lógica de `store.js` nueva o modificada lleva su prueba. Las herramientas de auditoría (Playwright, axe-core) se usan desde una carpeta temporal fuera del repositorio.
- **Idioma:** Todo el código visible al usuario, textos legales, etiquetas, mensajes de error y documentación deben estar en español de España.

## 2. Accesibilidad (WCAG 2.1 AA — Obligatorio)
- Atributo `lang="es"` en la etiqueta `<html>` y jerarquía lógica de encabezados (`<h1>` a `<h3>`).
- Contraste mínimo de 4,5:1 entre texto y fondo.
- Navegación completa por teclado con indicador de `:focus-visible` claro en todos los elementos interactivos.
- Todos los `<input>` y `<select>` deben tener su `<label for="...">` asociado explícitamente.
- Todas las imágenes e iconos funcionales deben tener atributo `alt` descriptivo (o `aria-hidden="true"` si son puramente decorativos).

## 3. Diseño Responsive (Obligatorio)
- Diseño *Mobile-First* funcional desde **320 px** de ancho hasta escritorio sin desplazamiento horizontal (`overflow-x: hidden` controlado, tablas adaptables).
- Áreas táctiles y botones de al menos 44×44 px.

## 4. Protección de Datos (RGPD / LOPDGDD / LSSI) y Datos Sintéticos
- Pie de página global visible en todas las vistas con enlaces funcionales (modales o vistas) a **Aviso Legal** y **Política de Privacidad** (indicando que son textos orientativos).
- En el formulario de alta de donantes, incluir información básica de protección de datos y una casilla de confirmación de lectura de esa información, **desmarcada por defecto** y obligatoria (no es la base jurídica del tratamiento).
- **Datos sintéticos:** Usar exclusivamente nombres, direcciones y NIF ficticios (ej. formato `00000000T` o ficticios marcados claramente como prueba). Prohibido usar datos personales reales o claves API.
- **Base jurídica coherente:** los textos legales y el bloque de información del formulario citan la misma base: ejecución de la relación de donación y obligación legal (art. 6.1.b y 6.1.c RGPD). El consentimiento solo se menciona para comunicaciones opcionales. La casilla del alta confirma la lectura de la información.
- **Versión de la política única:** `VERSION_POLITICA` se define solo en `src/js/constantes.js`. Ningún otro archivo repite el literal.
- **Confirmación de lectura registrada:** `consentimiento_rgpd` (nombre mantenido por compatibilidad) es un objeto `{ aceptado, fecha (ISO con hora), version_politica }`. Cualquier cambio de estructura en `localStorage` incrementa la versión de esquema y aporta migración.
- **Derechos del interesado:** el detalle del donante permite exportar, rectificar y suprimir. Si hay donaciones, no se elimina: se conservan por obligación legal (art. 17.3.b RGPD) y se limita el tratamiento. Los mensajes de estado usan `role="status"` y los modales de confirmación son accesibles.
- **Minimización del NIF:** el NIF aparece enmascarado salvo en el certificado (art. 24 Ley 49/2002) o por acción explícita del usuario con un botón con `aria-pressed`.
- **Sin autenticación en el repositorio:** no se implementan login ni contraseñas. La limitación y los requisitos de producción se documentan en el README.
- **Coherencia texto-datos:** los datos que se citan en los textos legales (p. ej. `inscripcion_registro`) deben coincidir literalmente con `data/entidad.json`.
- **Textos legales:** todos conservan el aviso "texto orientativo, no asesoramiento jurídico".
- **Sin duplicación:** `mostrarTextoLegal` vive en `src/js/components/legal.js` y se reutiliza.
