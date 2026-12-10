package com.healthtrace.dispensacion.dto.request;

import jakarta.validation.constraints.NotBlank;

// El texto que la farmacia leyó del QR (o escribió a mano)
public record TokenRequest(
        @NotBlank String token
) {
}
