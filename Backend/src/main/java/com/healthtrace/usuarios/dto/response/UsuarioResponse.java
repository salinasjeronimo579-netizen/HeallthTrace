package com.healthtrace.usuarios.dto.response;

import java.time.Instant;
import java.util.UUID;

import com.healthtrace.usuarios.entity.RolUsuario;
import com.healthtrace.usuarios.entity.UsuarioEntity;

// Nunca incluye el passwordHash
public record UsuarioResponse(
        UUID id,
        String nombre,
        String email,
        RolUsuario rol,
        boolean activo,
        Instant createdAt
) {

    public static UsuarioResponse from(UsuarioEntity u) {
        return new UsuarioResponse(
                u.getId(),
                u.getNombre(),
                u.getEmail(),
                u.getRol(),
                u.isActivo(),
                u.getCreatedAt());
    }
}
