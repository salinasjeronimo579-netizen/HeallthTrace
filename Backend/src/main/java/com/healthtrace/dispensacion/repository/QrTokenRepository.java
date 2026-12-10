package com.healthtrace.dispensacion.repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthtrace.dispensacion.entity.QrTokenEntity;

public interface QrTokenRepository extends JpaRepository<QrTokenEntity, UUID> {

    Optional<QrTokenEntity> findByTokenHash(String tokenHash);

    // Bloqueo pesimista al dispensar: dos farmacias con el mismo QR no pueden usarlo a la vez (RN-03)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT q FROM QrTokenEntity q WHERE q.tokenHash = :hash")
    Optional<QrTokenEntity> buscarParaActualizar(@Param("hash") String hash);

    // Al generar un QR nuevo, los anteriores que sigan vigentes quedan anulados (RN-04)
    @Modifying(flushAutomatically = true, clearAutomatically = true) // que Hibernate no use datos viejos de su caché
    @Query("""
            UPDATE QrTokenEntity q SET q.revocadoEn = :ahora
            WHERE q.prescripcionId = :prescripcionId AND q.usadoEn IS NULL AND q.revocadoEn IS NULL
            """)
    int revocarVigentes(@Param("prescripcionId") UUID prescripcionId, @Param("ahora") Instant ahora);
}
