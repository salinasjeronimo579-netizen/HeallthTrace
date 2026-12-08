package com.healthtrace.prescripciones.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.prescripciones.entity.PrescripcionEntity;

public interface PrescripcionRepository extends JpaRepository<PrescripcionEntity, UUID> {
}
