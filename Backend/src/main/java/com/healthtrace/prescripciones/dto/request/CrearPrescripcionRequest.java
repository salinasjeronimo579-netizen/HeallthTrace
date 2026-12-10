package com.healthtrace.prescripciones.dto.request;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record CrearPrescripcionRequest(
        @NotNull UUID pacienteId,
        @NotNull UUID entradaClinicaId,

        // Al menos un medicamento (PR-16). @Valid valida también cada ítem.
        @NotEmpty @Valid List<ItemRequest> items
) {
}
