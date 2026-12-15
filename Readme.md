<p align="center">
  <img src="images/aws-logo.png" alt="Logotipo de AWS" height="60">
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="images/cfp-logo.png" alt="Logotipo de Campus Digital FP" height="60">
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="images/apser-logo.png" alt="Logotipo de Apser" height="60">
</p>

# Gestión de Donaciones ONG (Ley 49/2002)

Prototipo web para que una ONG registre donaciones en dinero y emita certificados fiscales (art. 24 de la Ley 49/2002). Está hecho con HTML, CSS y JavaScript sin dependencias. Los datos se guardan en `localStorage` y se precargan con datos ficticios.

> **Solo válido para demo con datos ficticios.** No debe usarse con datos personales reales. Los textos legales son orientativos y no constituyen asesoramiento jurídico.

## Cómo arrancar la aplicación en local

La aplicación usa módulos ES y `fetch`, así que no funciona abriendo `index.html` con doble clic (`file://`). Hay que servirla por HTTP desde la **raíz del repositorio**, porque lee `data/` y `docs/`, que están fuera de `src/`.

1. Instala [Node.js](https://nodejs.org/) (versión LTS).
2. Abre una terminal en la raíz del repositorio y ejecuta:

   ```
   npx serve .
   ```

3. Abre en el navegador la dirección que indique la terminal, añadiendo `/src/` (por ejemplo, `http://localhost:3000/src/`).

Sirve cualquier servidor de archivos estáticos (por ejemplo, la extensión Live Server de VS Code, abriendo `src/index.html`). Para volver a los datos de demo, borra los datos del sitio en el navegador (`localStorage`) y recarga.

## Protección de datos

Esta sección resume el tratamiento de datos de la aplicación. El texto completo está en `docs/politica-privacidad.md` y `docs/aviso-legal.md` (también accesibles desde el pie de página).

### Qué datos se tratan

- **Del donante:** nombre y apellidos o razón social, NIF, domicilio fiscal y fecha de alta.
- **De cada donación:** fecha, importe y forma de pago.
- **Registro de la información entregada:** fecha y hora en que la persona confirmó haber leído la información de protección de datos, y versión de la política vigente en ese momento.
- Los datos los facilita la propia persona donante. No hay decisiones automatizadas ni elaboración de perfiles.

### Medidas aplicadas

- **Base jurídica coherente** en el formulario y en la política: ejecución de la relación de donación y obligación legal (art. 6.1.b y 6.1.c RGPD). La app no envía comunicaciones, así que no se pide consentimiento.
- **Información básica** visible en el alta, con enlace a la política completa. La casilla de confirmación de lectura está desmarcada por defecto y es obligatoria.
- **Registro del consentimiento** como `{ aceptado, fecha, version_politica }`. La versión se define en un único sitio (`src/js/constantes.js`).
- **Versión del esquema de almacenamiento** con migración automática, para no perder datos guardados con estructuras anteriores.
- **Minimización del NIF:** aparece enmascarado en listados, selectores y detalle. Se puede mostrar con el botón "Mostrar NIF". En el formulario de edición solo se ve y se modifica tras pulsar "Modificar NIF". Solo se ve completo, sin pedirlo, en el certificado, donde es obligatorio (art. 24 Ley 49/2002).
- **Datos de demo ficticios:** nombres, NIF, domicilios y correos inventados.
- **Escape de HTML** en todo texto de usuario que se pinta en pantalla.
- **Integridad en el almacén:** no se registran donaciones de un donante inexistente o con el tratamiento limitado.

### Derechos implementados en la aplicación

Desde el detalle de cada donante:

- **Acceso y portabilidad:** "Exportar datos del donante" descarga un JSON con sus datos personales y sus donaciones.
- **Rectificación:** "Editar donante", con las mismas validaciones que el alta. Si no se pulsa "Modificar NIF", el NIF se conserva sin cambios.
- **Supresión:** "Eliminar donante", con confirmación en un modal accesible. Si el donante no tiene donaciones, se elimina. Si las tiene, no se elimina: se conservan por obligación legal (art. 17.3.b RGPD) y se limita el tratamiento. Un donante con el tratamiento limitado no se puede editar ni recibir nuevas donaciones.

La oposición y la retirada del consentimiento para comunicaciones opcionales se gestionan por los canales de contacto de la política (ficticios). La app no envía comunicaciones.

### Limitaciones de seguridad

- **No hay autenticación ni control de acceso.** Cualquier persona con acceso al navegador ve y modifica todos los datos.
- Los datos viven en el `localStorage` del navegador, sin cifrar. No hay servidor ni copia de seguridad.
- El borrado y la exportación actúan solo sobre ese navegador.
- Por eso la aplicación **solo es válida para demo con datos ficticios**.

### Qué haría falta en producción

- **Autenticación** de las personas usuarias y **control de acceso** por roles.
- **Backend** con base de datos, registro de accesos y copias de seguridad.
- **Cifrado en tránsito** (HTTPS/TLS) **y en reposo**.
- Revisión jurídica de los textos por un profesional y por el Delegado de Protección de Datos, y un procedimiento para atender solicitudes de derechos. Los artículos y plazos citados en la política se han contrastado con el texto del BOE (art. 30 del Código de Comercio, arts. 66 y 70 de la Ley 58/2003, art. 32 de la LOPDGDD y art. 24 de la Ley 49/2002), pero no sustituyen a esa revisión.
- Evaluación de si procede un registro de actividades del tratamiento y una evaluación de impacto.

## Pruebas automáticas

Las pruebas no necesitan dependencias. Requieren Node.js 22 o superior. Desde la raíz del repositorio:

```
node --test tests/
```

Cubren la capa de datos (migración de esquema, alta, rectificación, supresión con y sin donaciones, bloqueo de donaciones a donantes con tratamiento limitado) y la coherencia entre los datos de demo y los textos legales (por ejemplo, que la inscripción registral del aviso legal coincida con `data/entidad.json`).

## Lista de comprobación de accesibilidad y diseño responsive

Estado a la fecha de la última revisión (WCAG 2.1 AA). Las casillas marcadas se verificaron con axe-core y Playwright en 8 vistas y a 320, 480, 768 y 1024 px. Las que siguen sin marcar requieren una persona.

**Accesibilidad**

- [x] `lang="es"` en `<html>` y un `<h1>` por vista, con jerarquía de encabezados lógica.
- [x] Contraste de texto de al menos 4,5:1.
- [ ] Toda la app se maneja solo con teclado y el foco se ve en todos los elementos. *Verificado en el detalle del donante, los formularios y los modales; falta un recorrido manual completo.*
- [x] Cada `<input>`, `<select>` y `<textarea>` tiene su `<label for>`.
- [x] Las imágenes funcionales tienen `alt` y las decorativas `aria-hidden="true"`.
- [x] Los errores de formulario están asociados a su campo con `aria-describedby`.
- [ ] Los mensajes de estado usan `role="status"` y los avisos de error `role="alert"`. *La estructura está verificada; falta comprobar con un lector de pantalla (por ejemplo, NVDA) que se anuncian.*
- [x] Los modales atrapan el foco, se cierran con Escape y devuelven el foco al elemento que los abrió.
- [x] El botón "Mostrar NIF" usa `aria-pressed` y anuncia el cambio. *El anuncio real queda pendiente con lector de pantalla.*

**Diseño responsive**

- [x] Funciona desde 320 px de ancho sin desplazamiento horizontal de la página (las tablas se desplazan dentro de su contenedor).
- [x] Botones y áreas táctiles de al menos 44×44 px.
- [x] Se comprueba a 320, 480, 768 y 1024 px.
- [ ] El certificado se imprime limpio (sin navegación, botones ni pie de página) y con tipografía de al menos 11 pt. *Verificado emulando el medio de impresión; falta probar con Ctrl+P y "Guardar como PDF".*
---
# Hackathon Kiro AWS × Campus Digital FP

*Briefing interno*


## 1. El reto

### Reto: Donaciones económicas con certificado fiscal

Las ONG y entidades sociales hacen una labor enorme con recursos muy ajustados, y gran parte de su tiempo se va en tareas que la tecnología puede simplificar, como gestionar donaciones y sus certificados fiscales. En este hackathon, cada participante o pareja construye con Kiro un prototipo web funcional, siguiendo un método profesional que parte de las especificaciones.

Objetivo: aplicación para que una ONG registre las donaciones en dinero que recibe y emita certificados válidos para que las personas donantes se deduzcan la donación en el IRPF.

### 2.1. Niveles del reto

| **Nivel** | **Qué significa** |
|---|---|
| **Núcleo obligatorio** | Lo que debe funcionar sí o sí. Está pensado para completarse en el tiempo de desarrollo. |
| **Mejoras** | Funcionalidades que suman puntos una vez que el núcleo funciona. |
| **Desafío** | Para quien vaya más rápido y quiera llegar más lejos. |

*Completa primero el núcleo obligatorio: las mejoras y el desafío solo puntúan si el núcleo funciona.*

### 2.2. Funcionalidades

#### Núcleo obligatorio

- Ficha de la entidad: denominación, NIF y acogida al régimen fiscal de la Ley 49/2002.
- Alta de donantes: nombre y apellidos o razón social, NIF y domicilio fiscal.
- Registro de donaciones en dinero: fecha, importe y forma de pago.
- Certificado individual de una donación en versión imprimible, con el contenido del artículo 24 de la Ley 49/2002:
  - NIF y datos de identificación de la persona donante y de la entidad.
  - Mención de que la entidad está incluida entre las beneficiarias del mecenazgo.
  - Fecha e importe de la donación.
  - Carácter irrevocable de la donación.

#### Mejoras

- Certificado anual que agrupe las donaciones de un ejercicio.
- Exportación a PDF.
- Donaciones periódicas e histórico por donante.

#### Desafío

- Simulador de la deducción en el IRPF según la normativa vigente, que detecte a los donantes recurrentes.
- Exportación de los datos para el modelo 182, la declaración informativa de donativos.

### 2.3. Diseño accesible y responsive

Ambos requisitos son obligatorios en su nivel mínimo. Los extras suman puntos.

| **Requisito** | **Mínimo obligatorio** | **Extras** |
|---|---|---|
| **Accesibilidad (WCAG 2.1 AA)** | Uso completo con el teclado y foco visible, contraste de 4,5:1, etiquetas en los formularios, texto alternativo en las imágenes, encabezados correctos e idioma de la página. | Comprobación con lector de pantalla, ampliación al 200 %, lectura en voz alta con la voz del navegador, alto contraste, lectura fácil y reducción del movimiento. |
| **Diseño responsive** | Se ve correctamente en un móvil (desde 320 px) y en el escritorio, sin desplazamiento horizontal, con botones cómodos de pulsar. | Vista para tableta, y tablas y gráficos adaptados a pantallas pequeñas. |

*Consejo: fija los criterios mínimos de accesibilidad en una regla de proyecto (steering) de Kiro desde el principio. Así se cumplen solos en cada pantalla que generes.*

### 2.4. Entregables a subir a Github

1. Prototipo funcionando en local y demo en vivo, en el ordenador y en vista móvil.
2. Carpeta de especificaciones de Kiro.
3. Ficheros md de skills y steerings de Kiro.
4. Scripts de procesamiento y creación del prototipo siguiendo buenas prácticas de limpieza, modularidad y seguridad (evitar contraseñas, secrets, api keys, etc.)
   - (Opcional) Usar Github Pages o herramientas como Streamlit Cloud para publicar el prototipo creado
5. Datos sintéticos utilizados en la demo (ficticios: sin datos personales ni NIF reales).
6. Fichero README con las instrucciones para arrancar la aplicación y la lista de comprobación de accesibilidad y de diseño responsive.
7. Pitch de 3 minutos: a quién ayuda, qué problema resuelve, cómo se ha construido y qué impacto tiene.

### 2.5. Reglas comunes

- **Desarrollo spec driven:** el proyecto se construye a partir de especificaciones (requisitos, diseño y lista de tareas) y se entrega la carpeta de especificaciones. Se valora usar reglas de proyecto (steering) para fijar convenciones, idioma y criterios de accesibilidad, y automatizaciones (hooks) para generar tests o documentación. Se permiten frameworks y librerías de código abierto.
- **Protección de datos (RGPD, LOPDGDD y LSSI):** aviso legal y política de privacidad enlazados en todas las páginas, información básica y casilla de consentimiento sin marcar en los formularios, y solo los datos necesarios. Los textos legales pueden partir de un borrador de Kiro, indicando que son orientativos. Extras: registro de la versión aceptada, consulta/exportación/borrado de datos propios, datos ocultos parcialmente en listados y contraseñas cifradas.
- **Datos sintéticos:** todos los datos de la demo deben ser ficticios. No se pueden usar datos personales reales ni NIF reales.
- **Parejas:** en caso de participar por parejas, ambos miembros deben poder explicar cómo se ha construido la solución con Kiro.

## 3. Agenda del día (15-dic · 8:30–13:30)

| **Hora** | **Dur.** | **Bloque** | **Descripción** |
|---|---|---|---|
| **08:30–08:45** | 15 min | **Apertura** | Bienvenida institucional (Campus Digital FP + AWS + Apser). |
| **08:45–09:00** | 15 min | **Briefing del reto** | Detalle del problema, criterios de evaluación y entregables. Recordatorio rápido de Kiro (kick-off realizado el día anterior) |
| **09:00–12:00** | 3 h | **Desarrollo del hackathon** | Ideación, arquitectura, desarrollo de la solución, testing final, preparación de la demo |
| **12:00–12:10** | 10 min | **Entrega soluciones** | Entrega de soluciones a Github |
| **12:10–12:30** | 20 min | **Filtrado AWS** | Filtrado de las soluciones entregadas para seleccionar las finalistas / Sesión Apser. |
| **12:30–12:55** | 25 min | **Presentaciones** | Soluciones finalistas presentan (2–3 min/solución: pitch) |
| **12:55–13:10** | 15 min | **Deliberación** | El jurado evalúa las soluciones finalistas. |
| **13:10–13:30** | 20 min | **Premios y cierre** | **Anuncio de ganadores y entrega de premios por Luis Mariano Mallada Bolea (DG de Planificación, Centros y FP). Foto de grupo** |

## 4. Criterios de evaluación

La evaluación ponderada se aplica a cada participante o pareja finalista sobre los entregables del punto 2.4.

| **Criterio** | **Peso** | **Qué se valora** |
|---|---|---|
| **Uso de IDE y especificaciones** | 20 % | Calidad de los requisitos y del diseño, trazabilidad entre especificación y código, uso de steering, hooks y del chat de IA en todo el proceso (ver punto 2.5). |
| **Funcionalidad** | 25 % | Que funcionen las funcionalidades del reto (incluida la validez del certificado), la robustez y la calidad del código. |
| **Accesibilidad y diseño responsive** | 20 % | Cumplimiento de los requisitos del punto 2.3 y extras incorporados. |
| **Protección de datos** | 10 % | Cumplimiento del requisito de protección de datos del punto 2.5 y extras incorporados. |
| **Impacto social** | 10 % | Utilidad real para una entidad social y foco en las personas. |
| **Presentación** | 15 % | Claridad del pitch, demo con datos realistas y respuestas al jurado. |

*Regla del núcleo obligatorio: la funcionalidad se valora sobre el núcleo obligatorio (hasta el 80 % de su peso). Las mejoras y el desafío completan el 20 % restante. Si el núcleo no funciona, las mejoras no puntúan.*
