package com.healthtrace.prescripciones.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.prescripciones.entity.PrescripcionItemEntity;

public interface PrescripcionItemRepository extends JpaRepository<PrescripcionItemEntity, UUID> {

    List<PrescripcionItemEntity> findByPrescripcionId(UUID prescripcionId);
}
