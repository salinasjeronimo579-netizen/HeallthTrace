package com.healthtrace.usuarios.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.healthtrace.usuarios.dto.request.ActualizarUsuarioRequest;
import com.healthtrace.usuarios.dto.request.CambiarEstadoRequest;
import com.healthtrace.usuarios.dto.request.CrearUsuarioRequest;
import com.healthtrace.usuarios.dto.response.UsuarioResponse;
import com.healthtrace.usuarios.service.UsuarioService;

import jakarta.validation.Valid;

// Gestión de usuarios (CU-02, RF-03): solo el administrador
@RestController
@RequestMapping("/api/v1/usuarios")
@PreAuthorize("hasRole('ADMIN')")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public List<UsuarioResponse> listar() {
        return usuarioService.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResponse crear(
            @Valid @RequestBody CrearUsuarioRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return usuarioService.crear(request, actorId(jwt));
    }

    @PatchMapping("/{id}")
    public UsuarioResponse actualizar(
            @PathVariable UUID id,
            @Valid @RequestBody ActualizarUsuarioRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return usuarioService.actualizar(id, request, actorId(jwt));
    }

    @PatchMapping("/{id}/estado")
    public UsuarioResponse cambiarEstado(
            @PathVariable UUID id,
            @Valid @RequestBody CambiarEstadoRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return usuarioService.cambiarEstado(id, request.activo(), actorId(jwt));
    }

    // El id del administrador sale del token (claim "sub"), nunca de la URL
    private static UUID actorId(Jwt jwt) {
        return UUID.fromString(jwt.getSubject());
    }
}
