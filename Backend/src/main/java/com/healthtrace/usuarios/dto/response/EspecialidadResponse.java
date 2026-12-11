package com.healthtrace.usuarios.dto.response;

import com.healthtrace.usuarios.entity.EspecialidadEntity;

public record EspecialidadResponse(Integer id, String nombre) {

    public static EspecialidadResponse from(EspecialidadEntity e) {
        return new EspecialidadResponse(e.getId(), e.getNombre());
    }
}
