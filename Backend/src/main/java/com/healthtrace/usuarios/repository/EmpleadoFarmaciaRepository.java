package com.healthtrace.usuarios.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.usuarios.entity.EmpleadoFarmaciaEntity;

public interface EmpleadoFarmaciaRepository extends JpaRepository<EmpleadoFarmaciaEntity, UUID> {
}
