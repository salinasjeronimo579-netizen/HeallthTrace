package com.healthtrace.auditoria.service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.auditoria.dto.response.AuditoriaResponse;
import com.healthtrace.auditoria.repository.AuditoriaRepository;

@Service
public class AuditoriaService {

    // Las fechas del filtro se interpretan en hora de Colombia
    private static final ZoneId ZONA = ZoneId.of("America/Bogota");

    private final AuditoriaRepository auditoriaRepository;

    public AuditoriaService(AuditoriaRepository auditoriaRepository) {
        this.auditoriaRepository = auditoriaRepository;
    }

    // CU-03: lista de acciones, la más reciente primero. Cada filtro es opcional (null = no filtra).
    // shortcut: filtra en Java después de traer todo; pasar a una consulta en la BD si la tabla crece mucho
    @Transactional(readOnly = true)
    public List<AuditoriaResponse> listar(UUID usuarioId, String accion, LocalDate desde, LocalDate hasta) {
        // "desde" incluye todo ese día y "hasta" también: se compara contra el inicio del día siguiente
        Instant inicio = desde == null ? null : desde.atStartOfDay(ZONA).toInstant();
        Instant fin = hasta == null ? null : hasta.plusDays(1).atStartOfDay(ZONA).toInstant();

        return auditoriaRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .filter(a -> usuarioId == null || usuarioId.equals(a.getUsuarioId()))
                .filter(a -> accion == null || accion.equalsIgnoreCase(a.getAccion()))
                .filter(a -> inicio == null || !a.getCreatedAt().isBefore(inicio))
                .filter(a -> fin == null || a.getCreatedAt().isBefore(fin))
                .map(AuditoriaResponse::from)
                .toList();
    }
}
