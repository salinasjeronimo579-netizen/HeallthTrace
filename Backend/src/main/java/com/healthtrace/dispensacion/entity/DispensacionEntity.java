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

    private UUID prescripcionId; // módulo prescripciones: va por id (UNIQUE en la BD: RN-03)

    @OneToOne
    private QrTokenEntity qrToken;

    private UUID empleadoId; // módulo usuarios: va por id. La farmacia se obtiene a través de él.

    @CreationTimestamp
    private Instant createdAt;

    protected DispensacionEntity() {
    }

    public DispensacionEntity(UUID prescripcionId, QrTokenEntity qrToken, UUID empleadoId) {
        this.prescripcionId = prescripcionId;
        this.qrToken = qrToken;
        this.empleadoId = empleadoId;
    }

    public UUID getId() {
        return id;
    }

    public UUID getPrescripcionId() {
        return prescripcionId;
    }

    public UUID getEmpleadoId() {
        return empleadoId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
