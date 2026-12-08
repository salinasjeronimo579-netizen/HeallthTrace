package com.healthtrace.historia.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.historia.entity.EntradaClinicaEntity;

public interface EntradaRepository extends JpaRepository<EntradaClinicaEntity, UUID> {
}
