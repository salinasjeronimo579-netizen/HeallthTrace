package com.healthtrace.historia.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.historia.entity.EntradaClinicaEntity;

public interface EntradaRepository extends JpaRepository<EntradaClinicaEntity, UUID> {

    // Historial del paciente, la entrada más reciente primero
    List<EntradaClinicaEntity> findByPacienteIdOrderByCreatedAtDesc(UUID pacienteId);
}
