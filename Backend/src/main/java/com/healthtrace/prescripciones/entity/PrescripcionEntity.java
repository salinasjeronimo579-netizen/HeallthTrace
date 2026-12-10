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

    protected PrescripcionEntity() {
    }

    public PrescripcionEntity(
            UUID entradaClinicaId,
            UUID pacienteId,
            UUID medicoId,
            Instant venceEn) {
        this.entradaClinicaId = entradaClinicaId;
        this.pacienteId = pacienteId;
        this.medicoId = medicoId;
        this.venceEn = venceEn;
    }

    // "Vencida" no se guarda: se calcula comparando venceEn con la hora actual
    public boolean estaVencida() {
        return Instant.now().isAfter(venceEn);
    }

    public void marcarDispensada() {
        this.estado = EstadoPrescripcion.dispensada;
    }

    public UUID getId() {
        return id;
    }

    public UUID getEntradaClinicaId() {
        return entradaClinicaId;
    }

    public UUID getPacienteId() {
        return pacienteId;
    }

    public UUID getMedicoId() {
        return medicoId;
    }

    public EstadoPrescripcion getEstado() {
        return estado;
    }

    public Instant getVenceEn() {
        return venceEn;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
