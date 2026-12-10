package com.healthtrace.auditoria.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.healthtrace.auditoria.entity.AuditoriaEntity;

public record AuditoriaResponse(
        UUID id,
        UUID usuarioId,
        String accion,
        String entidad,
        UUID entidadId,
        String ip,
        Instant createdAt
) {

    public static AuditoriaResponse from(AuditoriaEntity a) {
        return new AuditoriaResponse(
                a.getId(),
                a.getUsuarioId(),
                a.getAccion(),
                a.getEntidad(),
                a.getEntidadId(),
                a.getIp(),
                a.getCreatedAt());
    }
}
