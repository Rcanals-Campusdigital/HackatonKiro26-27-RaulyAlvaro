# Reglas del Proyecto — Gestión de Donaciones ONG (Ley 49/2002)

## 1. Arquitectura y Calidad de Código (Cero código residual)
- **Desarrollo Spec-Driven estrictamente secuencial:** No generes ni modifiques código fuera de la tarea actual aprobada.
- **Cero código residual:** Prohibido dejar archivos de prueba huérfanos, imports sin usar, funciones duplicadas, estilos inline innecesarios o código comentado. Si refactorizas o reemplazas un componente, elimina o sobrescribe el anterior por completo.
- **Stack ligero y autocontenido:** Utiliza HTML5 semántico, CSS3 moderno (variables CSS, Flexbox/Grid) y JavaScript Vanilla modular (ES Modules) con persistencia en `localStorage` precargada con datos sintéticos, sin dependencias pesadas innecesarias.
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
- En el formulario de alta de donantes, incluir información básica de protección de datos y una casilla de consentimiento **desmarcada por defecto** y obligatoria.
- **Datos sintéticos:** Usar exclusivamente nombres, direcciones y NIF ficticios (ej. formato `00000000T` o ficticios marcados claramente como prueba). Prohibido usar datos personales reales o claves API.