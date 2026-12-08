package com.healthtrace.historia.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;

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

    private UUID entradaPreviaId;

    @CreationTimestamp
    private Instant createdAt;
}
