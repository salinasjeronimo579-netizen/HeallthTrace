package com.healthtrace.shared.event;

import java.util.UUID;

// Evento que publican los Services con ApplicationEventPublisher.
// El módulo auditoria lo escucha y lo guarda en la misma transacción.
public record AccionAuditada(
        UUID usuarioId,   // quién hizo la acción (null si no se sabe, ej.: login fallido)
        String accion,    // LOGIN, CREAR_USUARIO, DESACTIVAR_USUARIO...
        String entidad,   // tabla afectada, ej.: usuarios
        UUID entidadId    // registro afectado (puede ser null)
) {
}
