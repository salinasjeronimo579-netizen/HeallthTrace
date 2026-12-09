package com.healthtrace.usuarios.dto.request;

import jakarta.validation.constraints.NotNull;

public record CambiarEstadoRequest(
        @NotNull Boolean activo
) {
}
