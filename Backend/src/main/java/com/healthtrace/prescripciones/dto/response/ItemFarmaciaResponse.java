package com.healthtrace.prescripciones.dto.response;

import com.healthtrace.prescripciones.entity.PrescripcionItemEntity;

// Lo único que ve la farmacia (RN-02): medicamento, dosis y cantidad. Nada del historial.
public record ItemFarmaciaResponse(
        String medicamento,
        String dosis,
        int cantidad
) {

    public static ItemFarmaciaResponse from(PrescripcionItemEntity i) {
        return new ItemFarmaciaResponse(
                i.getMedicamento().getNombre() + " " + i.getMedicamento().getConcentracion(),
                i.getDosis(),
                i.getCantidad());
    }
}
