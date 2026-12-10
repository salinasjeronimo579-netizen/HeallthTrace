package com.healthtrace.dispensacion.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "qr_tokens")
public class QrTokenEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID prescripcionId; // módulo prescripciones: va por id

    private String tokenHash; // hash SHA-256 del token; el token real nunca se guarda (RNF-07)

    private Instant expiraEn;
    private Instant usadoEn;     // null = no se ha usado
    private Instant revocadoEn;  // null = no se anuló por generar uno nuevo

    @CreationTimestamp
    private Instant createdAt;

    protected QrTokenEntity() {
    }

    public QrTokenEntity(UUID prescripcionId, String tokenHash, Instant expiraEn) {
        this.prescripcionId = prescripcionId;
        this.tokenHash = tokenHash;
        this.expiraEn = expiraEn;
    }

    public boolean estaUsado() {
        return usadoEn != null;
    }

    public boolean estaRevocado() {
        return revocadoEn != null;
    }

    public boolean estaVencido() {
        return Instant.now().isAfter(expiraEn);
    }

    public void marcarUsado() {
        this.usadoEn = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getPrescripcionId() {
        return prescripcionId;
    }

    public String getTokenHash() {
        return tokenHash;
    }

    public Instant getExpiraEn() {
        return expiraEn;
    }

    public Instant getUsadoEn() {
        return usadoEn;
    }
}
