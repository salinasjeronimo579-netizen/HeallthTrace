package com.healthtrace.prescripciones.controller;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.healthtrace.prescripciones.dto.request.CrearPrescripcionRequest;
import com.healthtrace.prescripciones.dto.response.MedicamentoResponse;
import com.healthtrace.prescripciones.dto.response.PrescripcionResponse;
import com.healthtrace.prescripciones.service.PrescripcionService;

@RestController
@RequestMapping("/api/v1")
public class PrescripcionController {

    private final PrescripcionService prescripcionService;

    public PrescripcionController(PrescripcionService prescripcionService) {
        this.prescripcionService = prescripcionService;
    }

    // GET /api/v1/medicamentos?q=omep
    @GetMapping("/medicamentos")
    @PreAuthorize("hasRole('MEDICO')")
    public List<MedicamentoResponse> buscarMedicamentos(@RequestParam(defaultValue = "") String q) {
        return prescripcionService.buscarMedicamentos(q);
    }

    @PostMapping("/prescripciones")
    @PreAuthorize("hasRole('MEDICO')")
    @ResponseStatus(HttpStatus.CREATED)
    public PrescripcionResponse crear(
            @Valid @RequestBody CrearPrescripcionRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return prescripcionService.crear(request, UUID.fromString(jwt.getSubject()));
    }

    // El paciente solo ve las suyas: el id sale del token
    @GetMapping("/me/prescripciones")
    @PreAuthorize("hasRole('PACIENTE')")
    public List<PrescripcionResponse> misPrescripciones(@AuthenticationPrincipal Jwt jwt) {
        return prescripcionService.listarDelPaciente(UUID.fromString(jwt.getSubject()));
    }
}
