package com.healthtrace.dispensacion.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.healthtrace.dispensacion.entity.DispensacionEntity;

public record DispensacionResponse(
        UUID id,
        UUID prescripcionId,
        UUID empleadoId,
        Instant createdAt
) {

    public static DispensacionResponse from(DispensacionEntity d) {
        return new DispensacionResponse(
                d.getId(),
                d.getPrescripcionId(),
                d.getEmpleadoId(),
                d.getCreatedAt());
    }
}
