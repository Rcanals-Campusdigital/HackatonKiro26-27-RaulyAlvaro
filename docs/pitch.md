# Pitch de 3 minutos — Gestión de Donaciones ONG

Prototipo del Hackathon Kiro AWS × Campus Digital FP. Todos los datos de la demo son ficticios. Los textos legales son orientativos y no constituyen asesoramiento jurídico.

## Guion (3:00)

| Bloque | Tiempo | Duración |
|---|---|---|
| 1. A quién ayuda | 0:00 – 0:30 | 30 s |
| 2. Qué problema resuelve | 0:30 – 1:00 | 30 s |
| 3. Cómo se ha construido con Kiro | 1:00 – 1:45 | 45 s |
| 4. Qué impacto tiene y demo en vivo | 1:45 – 3:00 | 75 s |

### 1. A quién ayuda (0:00 – 0:30)

"Las entidades sociales hacen una labor enorme con recursos muy ajustados. En una ONG pequeña, la persona que lleva las cuentas suele ser también quien atiende a los donantes, prepara los proyectos y, en enero, tiene que cumplir con Hacienda.

Esta aplicación es para esas personas: las que gestionan donaciones en una fundación o asociación y quieren dedicar su tiempo a la misión, no al papeleo. Y para los donantes, que necesitan un certificado correcto para deducirse su donación en la renta."

### 2. Qué problema resuelve (0:30 – 1:00)

"Cada donación en dinero exige un certificado con unos requisitos concretos. La Ley 49/2002 dice qué debe contener: los datos de donante y entidad, la mención expresa del artículo 16, la fecha y el importe, el destino que se dará al donativo y el carácter irrevocable de la donación.

Hacerlo a mano en un documento de texto es lento y, sobre todo, es fácil olvidar un extremo. Un certificado incompleto puede impedir que el donante se deduzca la donación. Nuestra aplicación registra la donación y emite el certificado con todos esos extremos, listo para imprimir o guardar en PDF."

### 3. Cómo se ha construido con Kiro (1:00 – 1:45)

"Hemos trabajado con desarrollo guiado por especificaciones. Antes de escribir código, Kiro nos ayudó a redactar requisitos con criterios de aceptación verificables, un diseño de arquitectura y un plan de tareas. Cada tarea se aprobaba antes de pasar a la siguiente.

Fijamos las reglas del proyecto en archivos de steering: accesibilidad WCAG 2.1 AA, diseño desde 320 píxeles, protección de datos y datos siempre ficticios. Así se aplican solas en cada pantalla.

Y automatizamos: un hook de Kiro ejecuta las pruebas automáticas cuando el agente guarda un archivo, y una skill recoge cómo se emite correctamente el certificado del artículo 24.3. El resultado son más de treinta pruebas automáticas y una aplicación sin dependencias externas."

### 4. Qué impacto tiene y demo en vivo (1:45 – 3:00)

"El impacto es tiempo y confianza: menos horas de gestión administrativa y certificados correctos desde el primer momento. Además, la aplicación cuida a las personas: es accesible con teclado y lector de pantalla, funciona en el móvil y cumple con la protección de datos, con derechos de acceso, rectificación y supresión desde la propia pantalla.

Os lo enseño en directo."

(Pasar a la demo guiada: 75 segundos. Cierre: "Menos papeleo, más misión. Gracias.")

## Demo guiada (75 s)

Antes de empezar: abre la aplicación, borra los datos del sitio en el navegador para partir de los datos de demo y ponla a pantalla completa.

| Paso | Tiempo | Ruta | Qué se hace | Qué se dice |
|---|---|---|---|---|
| 1. Ficha de la entidad | 0:00 – 0:10 | `#/` | Mostrar la ficha de la Fundación Solidaria Esperanza | "La entidad está acogida al régimen fiscal de la Ley 49/2002. Estos datos salen directamente en cada certificado." |
| 2. Alta de donante | 0:10 – 0:30 | `#/donantes/nuevo` | Pulsar "Añadir donante". Rellenar: Persona Demostración, NIF `00000009D`, calle, código postal `28001`, municipio y provincia Madrid. Marcar la casilla de lectura y guardar | "Pedimos solo los datos necesarios, con la información de protección de datos a la vista. El NIF se valida y después se muestra enmascarado." |
| 3. Donación | 0:30 – 0:50 | `#/donaciones/nueva` | Elegir al donante recién creado, fecha de hoy, importe 100 €, forma de pago "Transferencia bancaria". Guardar | "Registrar una donación lleva unos pocos datos. El aviso de que se ha guardado se lee también con lector de pantalla." |
| 4. Certificado | 0:50 – 1:05 | `#/donaciones` y botón "Ver certificado" | Abrir el certificado de la donación nueva. Señalar la mención del artículo 16, el destino del donativo y la irrevocabilidad. Pulsar Ctrl+P para enseñar la vista de impresión | "Está todo lo que exige el artículo 24.3. Al imprimir desaparecen el menú y los botones, y se puede guardar como PDF." |
| 5. Cuadro de mando | 1:05 – 1:15 | `#/panel` | Mostrar el total recaudado, el número de donantes y el gráfico por ejercicio | "Y la entidad ve su impacto de un vistazo: cuánto ha recaudado, de cuántas personas y cómo." |

Plan B si algo falla: la demo no depende de internet, porque todo va en el navegador con `localStorage`. Si un paso se atasca, volver a `#/` y seguir desde el siguiente.

## Preguntas probables del jurado

- **¿Es seguro?** Es un prototipo con datos ficticios y sin autenticación. En el README se documenta lo que haría falta en producción: autenticación, control de acceso, servidor, cifrado y revisión jurídica de los textos.
- **¿Cómo sabéis que el certificado es válido?** Contrastamos el artículo 24.3 de la Ley 49/2002 y el artículo 6.1 del Real Decreto 1270/2003 con el BOE, y hay una prueba automática por cada extremo. La revisión jurídica final la debe hacer una persona profesional.
- **¿Qué papel ha tenido Kiro?** Las especificaciones por fases con aprobación entre tareas, el steering con las reglas de calidad, el hook de pruebas y la skill del certificado.
- **¿Y la accesibilidad?** Cumplimos WCAG 2.1 AA y lo hemos comprobado con axe-core. Queda pendiente la prueba manual con lector de pantalla, que está en el README como guía paso a paso.
