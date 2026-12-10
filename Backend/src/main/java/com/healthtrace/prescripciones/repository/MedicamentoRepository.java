package com.healthtrace.prescripciones.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.prescripciones.entity.MedicamentoEntity;

public interface MedicamentoRepository extends JpaRepository<MedicamentoEntity, Integer> {

    // Buscador de medicamentos para la prescripción (UI-08)
    List<MedicamentoEntity> findByNombreContainingIgnoreCaseOrderByNombre(String nombre);
}
