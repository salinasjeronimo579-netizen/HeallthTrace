package com.healthtrace.shared.exception;

// Se responde con 409 (lo hace el GlobalExceptionHandler).
public class ConflictoException extends RuntimeException {
    public ConflictoException(String mensaje) {
        super(mensaje);
    }
}
