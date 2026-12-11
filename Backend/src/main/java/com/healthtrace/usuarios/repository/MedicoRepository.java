package com.healthtrace.usuarios.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.usuarios.entity.MedicoEntity;

public interface MedicoRepository extends JpaRepository<MedicoEntity, UUID> {

    boolean existsByRegistroMedico(String registroMedico);
}
