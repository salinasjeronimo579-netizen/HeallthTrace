package com.healthtrace.prescripciones.dto.response;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record PrescripcionResponse(
        UUID id,
        UUID pacienteId,
        UUID medicoId,
        UUID entradaClinicaId,
        String estado,        // activa, dispensada o vencida
        Instant venceEn,
        Instant createdAt,
        List<ItemResponse> items
) {
}
