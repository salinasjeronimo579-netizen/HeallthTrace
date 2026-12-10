package com.healthtrace.prescripciones.dto.response;

import com.healthtrace.prescripciones.entity.PrescripcionItemEntity;

public record ItemResponse(
        MedicamentoResponse medicamento,
        String dosis,
        String frecuencia,
        String duracion,
        int cantidad
) {

    public static ItemResponse from(PrescripcionItemEntity i) {
        return new ItemResponse(
                MedicamentoResponse.from(i.getMedicamento()),
                i.getDosis(),
                i.getFrecuencia(),
                i.getDuracion(),
                i.getCantidad());
    }
}
