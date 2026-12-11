package com.healthtrace.historia.controller;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.healthtrace.historia.dto.request.CrearEntradaRequest;
import com.healthtrace.historia.dto.response.EntradaResponse;
import com.healthtrace.historia.service.EntradaService;

// Historia clínica. No hay endpoints para editar ni borrar (RN-01).
// El admin y la farmacia no tienen acceso a ninguno (RN-02, RNF-08).
@RestController
@RequestMapping("/api/v1")
public class EntradaController {

    private final EntradaService entradaService;

    public EntradaController(EntradaService entradaService) {
        this.entradaService = entradaService;
    }

    @PostMapping("/pacientes/{pacienteId}/entradas")
    @PreAuthorize("hasRole('MEDICO')")
    @ResponseStatus(HttpStatus.CREATED)
    public EntradaResponse registrar(
            @PathVariable UUID pacienteId,
            @Valid @RequestBody CrearEntradaRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return entradaService.registrar(pacienteId, request, UUID.fromString(jwt.getSubject()));
    }

    @GetMapping("/pacientes/{pacienteId}/entradas")
    @PreAuthorize("hasRole('MEDICO')")
    public List<EntradaResponse> listarPorPaciente(@PathVariable UUID pacienteId) {
        return entradaService.listarPorPaciente(pacienteId);
    }

    // El paciente solo ve su propio historial: el id sale del token, nunca de la URL
    @GetMapping("/me/entradas")
    @PreAuthorize("hasRole('PACIENTE')")
    public List<EntradaResponse> misEntradas(@AuthenticationPrincipal Jwt jwt) {
        return entradaService.listarPorPaciente(UUID.fromString(jwt.getSubject()));
    }
}
