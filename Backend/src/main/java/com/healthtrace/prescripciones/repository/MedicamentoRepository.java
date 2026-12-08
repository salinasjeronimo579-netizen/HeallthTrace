package com.healthtrace.prescripciones.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.prescripciones.entity.MedicamentoEntity;

public interface MedicamentoRepository extends JpaRepository<MedicamentoEntity, Integer> {
}
