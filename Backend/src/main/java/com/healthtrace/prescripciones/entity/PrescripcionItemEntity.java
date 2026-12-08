package com.healthtrace.prescripciones.entity;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "prescripcion_items")
public class PrescripcionItemEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    private PrescripcionEntity prescripcion;

    @ManyToOne
    private MedicamentoEntity medicamento;

    private String dosis;
    private String frecuencia;
    private String duracion;
    private int cantidad;
}
