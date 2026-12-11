package com.healthtrace.usuarios.dto.response;

import com.healthtrace.usuarios.entity.TipoDocumentoEntity;

public record TipoDocumentoResponse(Integer id, String codigo, String nombre) {

    public static TipoDocumentoResponse from(TipoDocumentoEntity t) {
        return new TipoDocumentoResponse(t.getId(), t.getCodigo(), t.getNombre());
    }
}
