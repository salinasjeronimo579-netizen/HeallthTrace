package com.healthtrace.shared.exception;

// Se responde con 403 (lo hace el GlobalExceptionHandler).
public class AccesoDenegadoException extends RuntimeException {

    public AccesoDenegadoException(String mensaje) {
        super(mensaje);
    }
}
