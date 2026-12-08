package com.healthtrace.shared.exception;

// Se responde con 404 (lo hará el GlobalExceptionHandler).
public class RecursoNoEncontradoException extends RuntimeException {
    public RecursoNoEncontradoException(String mensaje) {
        super(mensaje);
    }
}
