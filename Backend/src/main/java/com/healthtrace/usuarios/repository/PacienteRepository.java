package com.healthtrace.usuarios.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.usuarios.entity.PacienteEntity;

public interface PacienteRepository extends JpaRepository<PacienteEntity, UUID> {
}
