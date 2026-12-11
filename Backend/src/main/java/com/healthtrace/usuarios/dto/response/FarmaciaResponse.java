package com.healthtrace.usuarios.dto.response;

import java.util.UUID;

import com.healthtrace.usuarios.entity.FarmaciaEntity;

public record FarmaciaResponse(UUID id, String nombre, String nit, String direccion) {

    public static FarmaciaResponse from(FarmaciaEntity f) {
        return new FarmaciaResponse(
                f.getId(),
                f.getNombre(),
                f.getNit(),
                f.getDireccion());
    }
}
