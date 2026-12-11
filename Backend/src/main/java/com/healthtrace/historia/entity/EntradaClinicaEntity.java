package com.healthtrace.historia.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;

// RN-01: no tiene setters. Una vez creada no cambia (y el trigger de V2 lo garantiza en la BD).
@Entity
@Table(name = "entradas_clinicas")
public class EntradaClinicaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Paciente y médico son del módulo usuarios: se guardan por id, sin @ManyToOne.
    private UUID pacienteId;
    private UUID medicoId;

    private String motivo;
    private String diagnostico;
    private String tratamiento;

    // Si esta entrada corrige otra, apunta a ella
    private UUID entradaPreviaId;

    @CreationTimestamp
    private Instant createdAt;

    protected EntradaClinicaEntity() {
    }

    public EntradaClinicaEntity(
            UUID pacienteId,
            UUID medicoId,
            String motivo,
            String diagnostico,
            String tratamiento,
            UUID entradaPreviaId) {
        this.pacienteId = pacienteId;
        this.medicoId = medicoId;
        this.motivo = motivo;
        this.diagnostico = diagnostico;
        this.tratamiento = tratamiento;
        this.entradaPreviaId = entradaPreviaId;
    }

    public UUID getId() {
        return id;
    }

    public UUID getPacienteId() {
        return pacienteId;
    }

    public UUID getMedicoId() {
        return medicoId;
    }

    public String getMotivo() {
        return motivo;
    }

    public String getDiagnostico() {
        return diagnostico;
    }

    public String getTratamiento() {
        return tratamiento;
    }

    public UUID getEntradaPreviaId() {
        return entradaPreviaId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
