package com.healthtrace.prescripciones.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthtrace.prescripciones.entity.PrescripcionEntity;

public interface PrescripcionRepository extends JpaRepository<PrescripcionEntity, UUID> {

    // Prescripciones del paciente, la más reciente primero
    List<PrescripcionEntity> findByPacienteIdOrderByCreatedAtDesc(UUID pacienteId);

    // Bloqueo pesimista: si dos farmacias dispensan a la vez, la segunda espera a que la primera
    // termine y entonces ya ve la prescripción como dispensada (RN-03)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM PrescripcionEntity p WHERE p.id = :id")
    Optional<PrescripcionEntity> buscarParaActualizar(@Param("id") UUID id);
}
