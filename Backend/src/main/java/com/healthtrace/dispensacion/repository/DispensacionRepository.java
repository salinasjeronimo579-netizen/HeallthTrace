package com.healthtrace.dispensacion.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.dispensacion.entity.DispensacionEntity;

public interface DispensacionRepository extends JpaRepository<DispensacionEntity, UUID> {
}
