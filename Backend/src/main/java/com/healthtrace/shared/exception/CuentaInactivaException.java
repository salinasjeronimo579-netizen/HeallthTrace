package com.healthtrace.shared.exception;

// Se responde con 403 (lo hace el GlobalExceptionHandler).
public class CuentaInactivaException extends RuntimeException {

    public CuentaInactivaException(String mensaje) {
        super(mensaje);
    }
}
