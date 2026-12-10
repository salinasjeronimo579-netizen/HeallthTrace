package com.healthtrace.auditoria.service;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.healthtrace.auditoria.entity.AuditoriaEntity;
import com.healthtrace.auditoria.repository.AuditoriaRepository;
import com.healthtrace.shared.event.AccionAuditada;

// Recibe cada AccionAuditada que publique cualquier Service y la guarda.
// Es síncrono: corre en la misma transacción, así que si esto falla se deshace la acción completa.
@Component
public class AuditoriaListener {

    private final AuditoriaRepository auditoriaRepository;

    public AuditoriaListener(AuditoriaRepository auditoriaRepository) {
        this.auditoriaRepository = auditoriaRepository;
    }

    @EventListener
    public void registrar(AccionAuditada evento) {
        AuditoriaEntity registro = new AuditoriaEntity(
                evento.usuarioId(),
                evento.accion(),
                evento.entidad(),
                evento.entidadId(),
                ipActual());
        auditoriaRepository.save(registro);
    }

    // IP de la petición HTTP en curso; null si la acción no viene de una petición (ej.: una prueba)
    private static String ipActual() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes atributos) {
            return atributos.getRequest().getRemoteAddr();
        }
        return null;
    }
}
