package com.healthtrace.shared.exception;

// Se responde con 410 (lo hace el GlobalExceptionHandler).
public class RecursoVencidoException extends RuntimeException {

    public RecursoVencidoException(String mensaje) {
        super(mensaje);
    }
}
