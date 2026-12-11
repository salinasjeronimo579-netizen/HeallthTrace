package com.healthtrace.prescripciones.dto.response;

import com.healthtrace.prescripciones.entity.MedicamentoEntity;

public record MedicamentoResponse(
        Integer id,
        String nombre,
        String concentracion,
        String presentacion
) {

    public static MedicamentoResponse from(MedicamentoEntity m) {
        return new MedicamentoResponse(
                m.getId(),
                m.getNombre(),
                m.getConcentracion(),
                m.getPresentacion());
    }
}
