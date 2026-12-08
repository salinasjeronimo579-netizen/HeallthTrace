package com.healthtrace.prescripciones.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "prescripciones")
public class PrescripcionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Entrada (historia), paciente y médico (usuarios) son de otros módulos: van por id.
    private UUID entradaClinicaId;
    private UUID pacienteId;
    private UUID medicoId;

    @Enumerated(EnumType.STRING)
    private EstadoPrescripcion estado = EstadoPrescripcion.activa;

    private Instant venceEn;

    @CreationTimestamp
    private Instant createdAt;
}
