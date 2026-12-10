package com.healthtrace.historia.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.healthtrace.historia.entity.EntradaClinicaEntity;

public record EntradaResponse(
        UUID id,
        UUID pacienteId,
        UUID medicoId,
        String motivo,
        String diagnostico,
        String tratamiento,
        UUID entradaPreviaId,
        Instant createdAt
) {

    public static EntradaResponse from(EntradaClinicaEntity e) {
        return new EntradaResponse(
                e.getId(),
                e.getPacienteId(),
                e.getMedicoId(),
                e.getMotivo(),
                e.getDiagnostico(),
                e.getTratamiento(),
                e.getEntradaPreviaId(),
                e.getCreatedAt());
    }
}
