# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Médico:** registra entradas clínicas y prescripciones durante o después de la consulta.
- **Paciente:** consulta su historial y genera un QR temporal para retirar medicamentos.
- **Empleado de farmacia:** escanea el QR, ve solo lo necesario para entregar y registra la dispensación.
- **Administrador:** gestiona usuarios, farmacias y catálogos; no lee datos clínicos.

Uso mixto por igual: escritorio (consultorio, farmacia) y móvil.

## Product Purpose
Sistema web de historia clínica y prescripción digital. Sustituye la receta en papel por una prescripción trazable que se dispensa una sola vez mediante un QR de un solo uso.

## Capabilities and Constraints
- RN-01: entradas clínicas inmutables; un error se corrige con una nueva entrada.
- RN-02: cada rol ve solo lo suyo; la farmacia nunca ve historial ni diagnóstico.
- RN-03: una prescripción se dispensa una sola vez.
- RN-04: la prescripción vence a los 30 días; el QR vence a los 15 minutos y es de un solo uso.
- Fuera de alcance: citas, facturación, aseguradoras, laboratorio, apps nativas.
- Proyecto académico individual; backend aún parcial (auth y usuarios listos).

## Brand Commitments
- Tono: técnico y preciso, que transmita calma. Con vida: microinteracciones y animaciones al interactuar (p. ej. al pulsar botones); la página no debe sentirse estática.
- Identidad: logo y paleta en `../Docs/LogoHealthTrace.jpeg` (símbolo redibujado en SVG en `Frontend/src/components/Logo.tsx`). Colores: Teal Clínico #0D7377, Cian Trazabilidad #0284C7, Pizarra Oscuro #0F172A, Bruma Clínica #E6F4F4.
- Idioma: español.

## Evidence on Hand
No hay testimonios, métricas ni clientes reales; no inventarlos.

## Product Principles
1. Privacidad por rol: mostrar solo lo que el rol necesita.
2. Trazabilidad visible: lo clínico no se borra, se corrige con historia.
3. Calma bajo presión: interfaz clara para consultas y mostrador con prisa.
4. Viva pero sobria: el movimiento confirma acciones, no distrae.
