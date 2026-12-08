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

    private String tokenHash;

    private Instant expiraEn;
    private Instant usadoEn;
    private Instant revocadoEn;

    @CreationTimestamp
    private Instant createdAt;
}
