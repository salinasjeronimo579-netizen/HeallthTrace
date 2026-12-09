package com.healthtrace.usuarios.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthtrace.usuarios.dto.response.EspecialidadResponse;
import com.healthtrace.usuarios.dto.response.FarmaciaResponse;
import com.healthtrace.usuarios.dto.response.TipoDocumentoResponse;
import com.healthtrace.usuarios.service.CatalogoService;

// Catálogos de solo lectura para el formulario de usuario (UI-03): solo el administrador
@RestController
@RequestMapping("/api/v1")
@PreAuthorize("hasRole('ADMIN')")
public class CatalogoController {

    private final CatalogoService catalogoService;

    public CatalogoController(CatalogoService catalogoService) {
        this.catalogoService = catalogoService;
    }

    @GetMapping("/tipos-documento")
    public List<TipoDocumentoResponse> listarTiposDocumento() {
        return catalogoService.listarTiposDocumento();
    }

    @GetMapping("/especialidades")
    public List<EspecialidadResponse> listarEspecialidades() {
        return catalogoService.listarEspecialidades();
    }

    @GetMapping("/farmacias")
    public List<FarmaciaResponse> listarFarmacias() {
        return catalogoService.listarFarmacias();
    }
}
