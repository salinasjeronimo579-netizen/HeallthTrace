package com.healthtrace.historia.dto.request;

import java.util.UUID;

import jakarta.validation.constraints.NotBlank;

public record CrearEntradaRequest(
        @NotBlank String motivo,
        @NotBlank String diagnostico,
        @NotBlank String tratamiento,

        // Opcional: solo si esta entrada corrige otra (RN-01)
        UUID entradaPreviaId
) {
}
