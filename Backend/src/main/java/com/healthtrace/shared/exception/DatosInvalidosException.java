package com.healthtrace.shared.exception;

// Se responde con 400 (lo hace el GlobalExceptionHandler).
public class DatosInvalidosException extends RuntimeException {
    public DatosInvalidosException(String mensaje) {
        super(mensaje);
    }
}
