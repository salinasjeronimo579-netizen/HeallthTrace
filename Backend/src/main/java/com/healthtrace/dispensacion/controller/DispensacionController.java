package com.healthtrace.dispensacion.controller;

import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.healthtrace.dispensacion.dto.request.TokenRequest;
import com.healthtrace.dispensacion.dto.response.DispensacionResponse;
import com.healthtrace.dispensacion.dto.response.QrResponse;
import com.healthtrace.dispensacion.dto.response.ValidacionQrResponse;
import com.healthtrace.dispensacion.service.DispensacionService;
import com.healthtrace.dispensacion.service.QrService;

@RestController
@RequestMapping("/api/v1")
public class DispensacionController {

    private final QrService qrService;
    private final DispensacionService dispensacionService;

    public DispensacionController(QrService qrService, DispensacionService dispensacionService) {
        this.qrService = qrService;
        this.dispensacionService = dispensacionService;
    }

    // RF-11: el paciente genera el QR de una prescripción suya
    @PostMapping("/prescripciones/{id}/qr")
    @PreAuthorize("hasRole('PACIENTE')")
    @ResponseStatus(HttpStatus.CREATED)
    public QrResponse generarQr(@PathVariable UUID id, @AuthenticationPrincipal Jwt jwt) {
        return qrService.generar(id, UUID.fromString(jwt.getSubject()));
    }

    // RF-12, RF-13: la farmacia valida el QR
    @PostMapping("/qr/validar")
    @PreAuthorize("hasRole('FARMACIA')")
    public ValidacionQrResponse validar(@Valid @RequestBody TokenRequest request) {
        return dispensacionService.validar(request.token());
    }

    // RF-14: la farmacia registra la entrega
    @PostMapping("/dispensaciones")
    @PreAuthorize("hasRole('FARMACIA')")
    @ResponseStatus(HttpStatus.CREATED)
    public DispensacionResponse dispensar(
            @Valid @RequestBody TokenRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return dispensacionService.dispensar(request.token(), UUID.fromString(jwt.getSubject()));
    }
}
