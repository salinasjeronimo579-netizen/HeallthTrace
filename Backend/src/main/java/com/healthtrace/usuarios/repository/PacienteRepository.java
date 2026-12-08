package com.healthtrace.usuarios.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.usuarios.entity.PacienteEntity;

public interface PacienteRepository extends JpaRepository<PacienteEntity, UUID> {

    boolean existsByTipoDocumentoIdAndDocumento(Integer tipoDocumentoId, String documento);

    // Busca por nombre del usuario (sin importar mayúsculas) o por número de documento
    List<PacienteEntity> findByUsuarioNombreContainingIgnoreCaseOrDocumentoContaining(
            String nombre,
            String documento);
}
