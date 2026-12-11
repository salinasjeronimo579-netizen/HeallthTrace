package com.healthtrace.usuarios.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.usuarios.entity.TipoDocumentoEntity;

public interface TipoDocumentoRepository extends JpaRepository<TipoDocumentoEntity, Integer> {
}
