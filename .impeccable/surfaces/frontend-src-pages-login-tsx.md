---
version: 1
slug: "frontend-src-pages-login-tsx"
primary_target: "Frontend/src/pages/Login.tsx"
related_targets: ["Frontend/src/pages/Inicio.tsx"]
---

# Surface: Login e Inicio

Mode: Operate. Scope: `/login` (acceso) e `/` (inicio que confirma la sesión: nombre y rol). Uso mixto escritorio y móvil.
Constraints: tono técnico y calmado con vida en las interacciones; paleta e identidad dadas por el usuario (Docs/LogoHealthTrace.jpeg).

## Direction contract

THESIS: El acceso es un trazo, no un formulario en una caja: el símbolo se dibuja a sí mismo y la sesión es el final de ese trazo. Rechaza la tarjeta blanca centrada sobre degradado.

OWN-WORLD: Fondo Bruma Clínica (#E6F4F4 y un tono más claro), tinta Pizarra (#0F172A), Teal Clínico (#0D7377) para la acción principal, Cian Trazabilidad (#0284C7) para trazos, foco y estado de progreso. Lenguaje de componentes: líneas con terminal en punto, como los trazos del logo; el foco de un campo se dibuja como trazo cian que termina en punto.

STORY: El visitante ve la marca dibujarse, escribe correo y contraseña, pulsa Ingresar: el botón se comprime y un trazo recorre su borde mientras espera. Si falla, el error dice qué pasó. Si entra, Inicio lo saluda por nombre y ubica su rol en el flujo Médico → Paciente → Farmacia.

FIRST VIEWPORT: Escritorio: dos columnas; izquierda (5/12) panel Teal a toda altura con el símbolo grande (≈340px) dibujándose y wordmark + lema abajo; derecha formulario alineado a la izquierda, ancho ≤380px, título "Inicia sesión", correo, contraseña con mostrar/ocultar, botón Ingresar a todo el ancho. Móvil: banda Teal arriba con símbolo ≈96px, formulario debajo.

FORM: panel dividido con trazo animado; seed: none (pinned) "el logo está en Docs/LogoHealthTrace ... en esta imagen también te deje los colores principales que quiero que use la página" + "que sea algo técnico, y que la web transmita calma, pero ... animaciones al clickear un botón" + "al entrar se nos presente un login ... la página main nos muestre el nombre del usuario con su respectivo rol".
Signature interaction: dibujo del símbolo al cargar (stroke-dashoffset, ease-out exponencial, puntos al final); botón con compresión al pulsar y trazo de carga; en Inicio el nodo del rol late sobre la línea del flujo.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
