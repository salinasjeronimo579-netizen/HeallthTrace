package com.healthtrace.dispensacion.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthtrace.dispensacion.entity.QrTokenEntity;

public interface QrTokenRepository extends JpaRepository<QrTokenEntity, UUID> {
}
