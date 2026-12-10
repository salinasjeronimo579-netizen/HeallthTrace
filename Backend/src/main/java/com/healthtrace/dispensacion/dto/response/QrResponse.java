package com.healthtrace.dispensacion.dto.response;

import java.time.Instant;

// El frontend dibuja el QR con "token" y muestra la cuenta regresiva con "expiraEn"
public record QrResponse(
        String token,
        Instant expiraEn
) {
}
