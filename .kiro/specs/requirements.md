# Requisitos — Núcleo Obligatorio
## Gestión de Donaciones ONG (Ley 49/2002)

> Versión 1.0 · Fase 1 — Núcleo Obligatorio  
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
**quiero** registrar nuevos donantes con sus datos fiscales y consentimiento RGPD,  
**para** poder emitir certificados fiscales válidos.

### Criterios de aceptación

- **REQ-02-01** El formulario de alta contiene los campos: Nombre y apellidos (o Razón social), NIF, Domicilio fiscal (calle, número, CP, municipio, provincia).
- **REQ-02-02** El formulario incluye un bloque de información básica de protección de datos (responsable, finalidad, derechos) y una casilla de consentimiento desmarcada por defecto y obligatoria para guardar.
- **REQ-02-03** Todos los campos son obligatorios. Si falta alguno o el consentimiento no está marcado, el formulario muestra un mensaje de error descriptivo y no se guarda.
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

- **REQ-04-01** El certificado incluye todos los campos exigidos por el Art. 24 de la Ley 49/2002:
  - Identificación completa de la entidad: denominación, NIF y domicilio.
  - Mención literal de que la entidad está incluida entre las beneficiarias del mecenazgo de la Ley 49/2002.
  - Identificación completa del donante: nombre/razón social, NIF y domicilio fiscal.
  - Fecha exacta de la donación.
  - Importe exacto en euros (formato `#.##0,00 €`).
  - Forma de pago.
  - Mención literal al carácter irrevocable, puro y simple de la donación.
- **REQ-04-02** El certificado tiene una vista limpia (`/certificado?id=X`) que, al imprimir (`@media print`), oculta toda la navegación, botones y pie de página de la app, y muestra únicamente el contenido del certificado con tipografía legible (mínimo 11pt en papel).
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
