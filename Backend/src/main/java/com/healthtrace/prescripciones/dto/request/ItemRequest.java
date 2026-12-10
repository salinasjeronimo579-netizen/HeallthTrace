package com.healthtrace.prescripciones.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ItemRequest(
        @NotNull Integer medicamentoId,
        @NotBlank String dosis,
        @NotBlank String frecuencia,
        @NotBlank String duracion,
        @NotNull @Positive Integer cantidad
) {
}
