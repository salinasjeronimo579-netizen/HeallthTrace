package com.healthtrace.dispensacion.dto.response;

import java.util.List;
import java.util.UUID;

import com.healthtrace.prescripciones.dto.response.ItemFarmaciaResponse;

// Lo que ve la farmacia: solo medicamento, dosis y cantidad (RN-02)
public record ValidacionQrResponse(
        UUID prescripcionId,
        List<ItemFarmaciaResponse> items
) {
}
