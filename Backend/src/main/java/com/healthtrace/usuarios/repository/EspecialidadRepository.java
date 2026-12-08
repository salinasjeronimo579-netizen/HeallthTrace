package com.healthtrace.usuarios.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.usuarios.entity.EspecialidadEntity;

public interface EspecialidadRepository extends JpaRepository<EspecialidadEntity, Integer> {
}
