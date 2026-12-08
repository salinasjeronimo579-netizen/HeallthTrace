package com.healthtrace.shared.exception;

// Se responde con 400 (lo hará el GlobalExceptionHandler).
public class DatosInvalidosException extends RuntimeException {
    public DatosInvalidosException(String mensaje) {
        super(mensaje);
    }
}
