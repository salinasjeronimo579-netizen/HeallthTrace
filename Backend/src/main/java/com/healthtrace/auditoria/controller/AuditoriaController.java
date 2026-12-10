package com.healthtrace.auditoria.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthtrace.auditoria.dto.response.AuditoriaResponse;
import com.healthtrace.auditoria.service.AuditoriaService;

// Consulta de auditoría (CU-03, RF-04): solo el administrador
@RestController
@RequestMapping("/api/v1/auditoria")
@PreAuthorize("hasRole('ADMIN')")
public class AuditoriaController {

    private final AuditoriaService auditoriaService;

    public AuditoriaController(AuditoriaService auditoriaService) {
        this.auditoriaService = auditoriaService;
    }

    // GET /api/v1/auditoria?usuarioId=...&accion=LOGIN&desde=2026-12-01&hasta=2026-12-31
    @GetMapping
    public List<AuditoriaResponse> listar(
            @RequestParam(required = false) UUID usuarioId,
            @RequestParam(required = false) String accion,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return auditoriaService.listar(usuarioId, accion, desde, hasta);
    }
}
