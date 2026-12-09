package com.healthtrace.usuarios.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthtrace.usuarios.dto.response.PacienteResponse;
import com.healthtrace.usuarios.service.PacienteService;

// Búsqueda de pacientes (CU-04, RF-05): solo el médico
@RestController
@RequestMapping("/api/v1/pacientes")
@PreAuthorize("hasRole('MEDICO')")
public class PacienteController {

    private final PacienteService pacienteService;

    public PacienteController(PacienteService pacienteService) {
        this.pacienteService = pacienteService;
    }

    // GET /api/v1/pacientes?q=ana
    @GetMapping
    public List<PacienteResponse> buscar(@RequestParam(defaultValue = "") String q) {
        return pacienteService.buscar(q);
    }
}
