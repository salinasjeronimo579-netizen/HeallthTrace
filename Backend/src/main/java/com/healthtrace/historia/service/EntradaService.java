package com.healthtrace.historia.service;

import java.util.List;
import java.util.UUID;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.historia.dto.request.CrearEntradaRequest;
import com.healthtrace.historia.dto.response.EntradaResponse;
import com.healthtrace.historia.entity.EntradaClinicaEntity;
import com.healthtrace.historia.repository.EntradaRepository;
import com.healthtrace.shared.event.AccionAuditada;
import com.healthtrace.shared.exception.DatosInvalidosException;
import com.healthtrace.shared.exception.RecursoNoEncontradoException;
import com.healthtrace.usuarios.service.PacienteService;

@Service
public class EntradaService {

    private final EntradaRepository entradaRepository;
    private final PacienteService pacienteService;
    private final ApplicationEventPublisher eventos;

    public EntradaService(
            EntradaRepository entradaRepository,
            PacienteService pacienteService,
            ApplicationEventPublisher eventos) {
        this.entradaRepository = entradaRepository;
        this.pacienteService = pacienteService;
        this.eventos = eventos;
    }

    // CU-05: el médico registra una entrada. medicoId viene del JWT.
    @Transactional
    public EntradaResponse registrar(UUID pacienteId, CrearEntradaRequest request, UUID medicoId) {
        pacienteService.verificarExiste(pacienteId);

        // Una corrección solo puede apuntar a una entrada del mismo paciente
        if (request.entradaPreviaId() != null) {
            EntradaClinicaEntity previa = entradaRepository.findById(request.entradaPreviaId())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Entrada previa no encontrada"));
            if (!previa.getPacienteId().equals(pacienteId)) {
                throw new DatosInvalidosException("La entrada previa pertenece a otro paciente");
            }
        }

        EntradaClinicaEntity entrada = new EntradaClinicaEntity(
                pacienteId,
                medicoId,
                request.motivo().trim(),
                request.diagnostico().trim(),
                request.tratamiento().trim(),
                request.entradaPreviaId());
        entradaRepository.saveAndFlush(entrada); // flush: escribe ya en la BD para que createdAt tenga valor

        // Solo ids: la auditoría nunca guarda contenido clínico
        eventos.publishEvent(new AccionAuditada(
                medicoId,
                "CREAR_ENTRADA",
                "entradas_clinicas",
                entrada.getId()));
        return EntradaResponse.from(entrada);
    }

    // CU-06: historial del paciente, la entrada más reciente primero
    @Transactional(readOnly = true)
    public List<EntradaResponse> listarPorPaciente(UUID pacienteId) {
        pacienteService.verificarExiste(pacienteId);
        return entradaRepository.findByPacienteIdOrderByCreatedAtDesc(pacienteId)
                .stream()
                .map(EntradaResponse::from)
                .toList();
    }

    // Usado por prescripciones: la prescripción debe salir de una consulta de ese mismo paciente
    @Transactional(readOnly = true)
    public void verificarPertenece(UUID entradaId, UUID pacienteId) {
        EntradaClinicaEntity entrada = entradaRepository.findById(entradaId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Entrada clínica no encontrada"));
        if (!entrada.getPacienteId().equals(pacienteId)) {
            throw new DatosInvalidosException("La entrada clínica pertenece a otro paciente");
        }
    }
}
