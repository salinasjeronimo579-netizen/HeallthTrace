package com.healthtrace.dispensacion.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "dispensaciones")
public class DispensacionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private UUID prescripcionId; // módulo prescripciones: va por id

    @OneToOne
    private QrTokenEntity qrToken;

    private UUID empleadoId; // módulo usuarios: va por id

    @CreationTimestamp
    private Instant createdAt;
}
