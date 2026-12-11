package com.healthtrace.auth.dto.response;

import com.healthtrace.usuarios.dto.response.UsuarioResponse;

// { "token": "<jwt>", "usuario": { "id", "nombre", "rol", ... } }
public record LoginResponse(
        String token,
        UsuarioResponse usuario
) {
}
