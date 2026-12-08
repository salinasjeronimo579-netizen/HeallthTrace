package com.healthtrace.usuarios.dto.response;

import java.time.LocalDate;
import java.util.UUID;

import com.healthtrace.usuarios.entity.PacienteEntity;

public record PacienteResponse(
        UUID id,
        String nombre,
        String tipoDocumento,
        String documento,
        LocalDate fechaNacimiento,
        String telefono
) {

    public static PacienteResponse from(PacienteEntity p) {
        return new PacienteResponse(
                p.getUsuarioId(),
                p.getUsuario().getNombre(),
                p.getTipoDocumento().getCodigo(),
                p.getDocumento(),
                p.getFechaNacimiento(),
                p.getTelefono());
    }
}
