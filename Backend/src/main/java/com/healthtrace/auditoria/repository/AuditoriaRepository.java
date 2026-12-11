package com.healthtrace.auditoria.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.auditoria.entity.AuditoriaEntity;

public interface AuditoriaRepository extends JpaRepository<AuditoriaEntity, UUID> {
}
