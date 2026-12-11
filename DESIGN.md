---
name: HealthTrace
description: Historia clínica y prescripción digital, trazable de la consulta a la farmacia.
colors:
  teal: "#0d7377"
  teal-hondo: "#0a5b5e"
  teal-claro: "#9fd3d0"
  cian: "#0284c7"
  cian-claro: "#8fd3f7"
  pizarra: "#0f172a"
  pizarra-suave: "#3d4f5c"
  bruma: "#e6f4f4"
  bruma-clara: "#f4fafa"
  linea: "#c5dfdf"
  error: "#b42318"
  error-fondo: "#fdecea"
typography:
  display:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Manrope, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
rounded:
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  gap-campo: "6px"
  gap-campos: "20px"
  borde-pagina: "24px"
  borde-pagina-sm: "40px"
  bloque: "32px"
  seccion: "56px"
components:
  button-primary:
    backgroundColor: "{colors.teal}"
    textColor: "#ffffff"
    rounded: "{rounded.xl}"
    height: "48px"
    width: "100%"
  button-primary-hover:
    backgroundColor: "{colors.teal-hondo}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.pizarra-suave}"
    rounded: "{rounded.xl}"
    height: "40px"
    padding: "0 12px"
  button-ghost-hover:
    backgroundColor: "{colors.bruma}"
    textColor: "{colors.teal}"
  input:
    backgroundColor: "#ffffff"
    textColor: "{colors.pizarra}"
    rounded: "{rounded.xl}"
    height: "48px"
    padding: "0 16px"
  chip-rol:
    backgroundColor: "{colors.teal}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "4px 14px"
  alerta-error:
    backgroundColor: "{colors.error-fondo}"
    textColor: "{colors.error}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  panel-datos:
    backgroundColor: "{colors.bruma}"
    textColor: "{colors.pizarra}"
    rounded: "{rounded.2xl}"
    padding: "24px 40px"
---

# Design System: HealthTrace

## Overview

**Creative North Star: "El Trazo Clínico"**

HealthTrace se construye con la misma materia que su símbolo: trazos gruesos de esquinas redondeadas que terminan en un punto. Ese trazo es a la vez marca, estado y movimiento: el símbolo se dibuja al cargar, el foco de un campo es un trazo cian que termina en punto, la espera del botón es un trazo que recorre su borde, y el recorrido Médico → Paciente → Farmacia es una línea con nodos.

El tono es técnico y calmado. Campos de color planos (Bruma, Teal) sin degradados, tinta Pizarra, una sola acción Teal por pantalla y el Cian reservado para lo que se mueve o tiene foco. La densidad es holgada: formularios estrechos (máx. 380px), contenido a 5xl de ancho máximo, mucho aire entre secciones. El movimiento confirma acciones y nunca decora en bucle, salvo el latido del nodo del rol activo.

**Key Characteristics:**
- Trazo con terminal en punto como lenguaje único de marca, foco y progreso.
- Superficies planas por tono (Bruma clara de fondo, Bruma como bandeja, blanco para campos y cabecera).
- Teal para la acción principal y los paneles de marca; Cian solo para trazo, foco y estado.
- Manrope variable en una sola familia; jerarquía por peso (800/700/600/400) y tracking negativo en titulares.
- Movimiento con salida exponencial (`--ease-salida`) y respeto total a `prefers-reduced-motion`.

## Colors

Paleta clínica fría de la identidad (Docs/LogoHealthTrace.jpeg): un teal profundo, un cian de señal y neutros verdosos muy claros.

### Primary
- **Teal Clínico** (teal): botón principal, panel lateral del login, chip de rol, nodos del flujo sin recorrer y trazos primarios del símbolo.
- **Teal Hondo** (teal-hondo): hover y estado deshabilitado/cargando del botón principal.
- **Teal Claro** (teal-claro): "Trace" del wordmark sobre fondo teal y color de selección de texto.

### Secondary
- **Cian Trazabilidad** (cian): trazos secundarios del símbolo, trazo de foco de campos, anillo `:focus-visible`, caret, tramo recorrido y nodo activo del flujo. Es el color de "lo que está pasando ahora".
- **Cian Claro** (cian-claro): trazos secundarios sobre teal, trazo de carga del botón y punto del chip de rol.

### Neutral
- **Pizarra Oscuro** (pizarra): tinta de todo el texto principal.
- **Pizarra Suave** (pizarra-suave): texto secundario, descripciones, etiquetas de datos e íconos de botones fantasma.
- **Bruma Clara** (bruma-clara): fondo de página.
- **Bruma Clínica** (bruma): bandejas (panel de datos de sesión) y fondo hover de botones fantasma.
- **Línea** (linea): bordes de campos, divisores, borde inferior de la cabecera, línea base del flujo.
- **Blanco** (#ffffff): fondo de campos y cabecera; texto sobre teal.

### Estado
- **Error** (error) sobre **Error Fondo** (error-fondo): mensaje de error con borde al 25% del rojo; los campos inválidos llevan el borde al 60% y la etiqueta en rojo.

### Rol
Cada rol tiene un color que lo ubica en toda la sesión (`data-rol` en el layout; utilidades `bg-rol`, `text-rol`, `bg-rol-fondo`, `bg-rol-claro`). Todos pasan 4.5:1 con texto blanco.
- **Médico:** `#0d7377` (teal), fondo `#e6f4f4`, claro `#9fd3d0`.
- **Paciente:** `#0369a1` (azul), fondo `#e3f1fa`, claro `#8fd3f7`.
- **Farmacia:** `#b45309` (ámbar oscuro), fondo `#fbf0e1`, claro `#f6c88f`.
- **Admin:** `#0f172a` (pizarra), fondo `#eaeef2`, claro `#b8c2cf`.

Se usa en la franja del inicio, los botones de función, el chip del rol, el trazo del menú activo y los nodos del Flujo. El foco de los campos sigue siendo cian y el error sigue siendo rojo en todos los roles. Nunca rojo ni amarillo puro como color de rol: se confunden con error y advertencia.

### Named Rules
**The Cian Es Movimiento Rule.** El cian marca foco y progreso; nunca rellena una acción ni un fondo. La posición actual (menú activo, nodo del Flujo) usa el color del rol. Si algo es cian, el usuario lo está tocando o el sistema está trabajando.

**The Una Acción Teal Rule.** Cada pantalla tiene como mucho un botón relleno en teal; el resto de acciones son fantasma (Pizarra Suave, hover Bruma).

## Typography

**Display Font:** Manrope (con ui-sans-serif, system-ui)
**Body Font:** Manrope (con ui-sans-serif, system-ui)

**Character:** Una sola grotesca geométrica, variable 200–800 y servida localmente (`/fonts/manrope-*.woff2`). La jerarquía sale del peso y del tracking negativo, no de cambiar de familia.

### Hierarchy
- **Display** (800, 2.25rem → 3rem desde `sm`, 1.25, -0.035em, `text-balance`): saludo de Inicio ("Hola, …").
- **Headline** (800, 2rem, 1.25, -0.03em): título de formulario ("Inicia sesión"). El wordmark usa también 800 y -0.03em.
- **Title** (700, 1.25rem, -0.02em): encabezados de sección.
- **Body** (400, 1rem, 1.5): texto corriente; descripciones a máx. 60ch con `text-pretty`. Lede de Inicio a 1.125rem.
- **Label** (600, 0.875rem): etiquetas de campo y botones fantasma; los datos llevan 600 y `tabular-nums`.

### Named Rules
**The Peso No Familia Rule.** Nunca se añade una segunda familia tipográfica; el contraste se consigue con 800 frente a 400 y tracking negativo en todo lo que sea 1.25rem o más.

## Layout

Móvil primero con un salto de composición en `lg` (1024px). En el login: rejilla de 12 columnas, panel de marca teal a 5 columnas y toda la altura, formulario en las 7 restantes alineado a la izquierda (padding lateral 10%, arranque a 24vh); en móvil el panel se vuelve una banda superior con el símbolo a 96px. En páginas internas: cabecera blanca de 64px y contenido centrado a `max-w-5xl` con 24px de margen.

Ritmo de espaciado sobre la escala de 4px de Tailwind: 6px entre etiqueta y campo, 20px entre campos, 28–32px antes de acciones y bloques, 56–64px entre secciones (con divisor `linea` y 40px de aire superior). Anchos de lectura limitados (26ch en el lema, 60ch en descripciones, 380px en formularios).

## Elevation & Depth

Sistema plano por tono. La profundidad se expresa con capas de color (Bruma Clara → Bruma → blanco) y divisores de 1px en `linea`, no con sombras. La única sombra es la del botón principal, teñida de teal, que se encoge al pulsar para reforzar la compresión.

### Shadow Vocabulary
- **Acción en reposo** (`box-shadow: 0 6px 16px -6px rgb(13 115 119 / 0.55)`): solo el botón principal.
- **Acción pulsada** (`box-shadow: 0 2px 6px -2px rgb(13 115 119 / 0.5)`): estado `:active` del botón principal.

### Named Rules
**The Plano Por Tono Rule.** Las tarjetas y bandejas no llevan sombra ni borde; se separan del fondo por el tono Bruma. La sombra es exclusiva de la acción principal.

## Shapes

Esquinas suaves y consistentes: 12px (`rounded-xl`) para campos, botones y alertas; 16px (`rounded-2xl`) para bandejas; 8px (`rounded-lg`) para botones de ícono dentro de campos; círculo completo para chips, nodos y puntos. La geometría recurrente es la del símbolo: trazo grueso con curvas redondeadas y un punto como terminal. Los íconos son SVG de trazo (1.8 sobre 24, extremos y uniones redondeados) y un punto relleno cuando hace falta una terminal.

### Named Rules
**The Terminal En Punto Rule.** Toda línea con significado (foco, flujo, símbolo) termina o se marca con un punto. Una línea sin punto es solo un divisor.

## Components

### Buttons
- **Shape:** esquinas suaves (12px).
- **Primary:** teal con texto blanco en 700, 48px de alto, ancho completo en formularios, sombra teñida de teal.
- **Hover / Active:** pasa a teal-hondo; al pulsar se comprime a `scale(0.97)` y la sombra se recoge (150ms, ease-out).
- **Cargando:** texto "Verificando…", fondo teal-hondo, cursor `progress` y un trazo cian-claro de 3px (16% del perímetro) que recorre el borde en bucle lineal de 1.4s.
- **Ghost:** texto Pizarra Suave 600 a 0.875rem, 40px de alto, ícono de 18px; hover Bruma con texto teal; pulsado `scale(0.95)`.
- **Ícono en campo:** 36px, 8px de radio, mismo hover que el fantasma, pulsado `scale(0.9)`.

### Chips
- **Rol:** píldora teal, texto blanco 700 a 1rem, con un punto cian-claro de 8px delante. Identifica el rol del usuario.

### Cards / Containers
- **Corner Style:** 16px.
- **Background:** Bruma sobre fondo Bruma Clara.
- **Shadow Strategy:** ninguna (ver Plano Por Tono).
- **Border:** ninguno.
- **Internal Padding:** 24px, 40px laterales desde `sm`; contenido en rejilla de 3 columnas en `sm`.

### Inputs / Fields
- **Style:** fondo blanco, borde 1px `linea`, 12px de radio, 48px de alto, 16px de padding, texto 1rem; placeholder Pizarra Suave al 85%; caret cian.
- **Hover:** borde teal al 60%.
- **Focus:** borde cian y un trazo cian de 2px que crece desde la izquierda por el borde inferior (300ms, `--ease-salida`), seguido de un punto cian de 8px que aparece en su extremo (200ms, retraso 200ms).
- **Error:** borde error al 60%, etiqueta en rojo, `aria-invalid`, y alerta debajo con ícono de trazo.

### Navigation
- **Cabecera:** blanca, 64px, borde inferior `linea`; logo horizontal a la izquierda (símbolo 32px + wordmark 800 con "Trace" en cian), acción fantasma "Cerrar sesión" a la derecha.

### Inicio
Franja `bg-rol-fondo` (radio 24px) con el chip del rol, el saludo en 800 y el Flujo grande; el símbolo se dibuja detrás en el color del rol al 13% (8% en móvil, abajo a la derecha). Debajo, un botón grande por función: la principal rellena en el color del rol, las demás blancas con hover `rol-fondo`. Cada botón termina en un trazo que se llena hasta su punto al pasar el cursor y una flecha en círculo; al presionar se hunde a 0.98.

### Flujo (signature)
Línea horizontal de tres nodos (Médico → Paciente → Farmacia) con nombre en 700 y acción en Pizarra Suave. Cada nodo lleva el color de su rol: anillo con centro blanco, o sólido y latiendo (`latido`, 1.8s, infinito) si es el rol del usuario. Sin rol activo, la línea completa se dibuja una vez. Con rol activo, el trazo de 3px se dibuja tramo a tramo desde Médico hasta el rol, cada tramo en el color del rol del que sale. Variante clara para fondo teal (línea blanca al 45%, nodos teal con anillo blanco) y variante grande (nodos de 24px).

### Símbolo animado (signature)
El símbolo se dibuja trazo a trazo al cargar (`trazar`, 1.4s, `--ease-salida`, escalonado 0.15s) y sus cuatro puntos aparecen al final (`aparecer-punto`, 0.5s, a 1.1s). Sobre teal los trazos pasan a blanco y cian-claro.

### Motion
Toda entrada de contenido usa `entrar` (0.6s, `--ease-salida`, desde 6px abajo y opacidad 0.35). Transiciones de estado a 150ms. Con `prefers-reduced-motion` todas las animaciones y transiciones se reducen a 1ms y una sola iteración.

## Do's and Don'ts

### Do:
- **Do** dibujar foco, progreso y posición con un trazo cian que termina en punto.
- **Do** usar `--ease-salida` (cubic-bezier(0.16, 1, 0.3, 1)) para todo lo que entra o se dibuja, y 150ms para hover y pulsado.
- **Do** dar respuesta física a cada pulsación: los botones se comprimen (`scale` 0.97 / 0.95 / 0.9 según tamaño).
- **Do** separar superficies por tono (Bruma Clara, Bruma, blanco) y divisores `linea` de 1px.
- **Do** usar íconos SVG de trazo 1.8 con extremos redondeados, en `currentColor`.
- **Do** mantener el anillo `:focus-visible` cian de 2px con 3px de separación en todo elemento interactivo.

### Don't:
- **Don't** usar el cian como relleno de botones o fondos; es exclusivo de foco, trazo y estado.
- **Don't** poner sombras en tarjetas, bandejas o cabeceras; la sombra teñida de teal es solo del botón principal.
- **Don't** usar degradados; los campos de color son planos.
- **Don't** introducir una segunda familia tipográfica ni fuentes de sistema como display.
- **Don't** animar en bucle nada que no sea un estado vivo (carga del botón, latido del rol activo).
