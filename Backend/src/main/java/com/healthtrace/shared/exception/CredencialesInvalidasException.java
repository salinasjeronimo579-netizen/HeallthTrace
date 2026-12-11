package com.healthtrace.shared.exception;

// Se responde con 401 (lo hace el GlobalExceptionHandler).
public class CredencialesInvalidasException extends RuntimeException {

    public CredencialesInvalidasException(String mensaje) {
        super(mensaje);
    }
}
