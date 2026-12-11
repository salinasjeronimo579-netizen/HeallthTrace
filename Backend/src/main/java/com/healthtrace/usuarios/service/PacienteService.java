package com.healthtrace.usuarios.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.shared.exception.RecursoNoEncontradoException;
import com.healthtrace.usuarios.dto.response.PacienteResponse;
import com.healthtrace.usuarios.repository.PacienteRepository;

@Service
public class PacienteService {

    private final PacienteRepository pacienteRepository;

    public PacienteService(PacienteRepository pacienteRepository) {
        this.pacienteRepository = pacienteRepository;
    }

    // CU-04: el médico busca por nombre o documento. Solo salen pacientes porque se busca en su tabla.
    @Transactional(readOnly = true)
    public List<PacienteResponse> buscar(String texto) {
        if (texto == null || texto.isBlank()) {
            return List.of();
        }
        String q = texto.trim();
        return pacienteRepository.findByUsuarioNombreContainingIgnoreCaseOrDocumentoContaining(q, q)
                .stream()
                .map(PacienteResponse::from)
                .toList();
    }

    // Usado por otros módulos (historia, prescripciones) antes de guardar algo de un paciente
    @Transactional(readOnly = true)
    public void verificarExiste(UUID pacienteId) {
        if (!pacienteRepository.existsById(pacienteId)) {
            throw new RecursoNoEncontradoException("Paciente no encontrado");
        }
    }
}
