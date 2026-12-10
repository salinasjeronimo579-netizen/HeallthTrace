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

    protected PrescripcionItemEntity() {
    }

    public PrescripcionItemEntity(
            PrescripcionEntity prescripcion,
            MedicamentoEntity medicamento,
            String dosis,
            String frecuencia,
            String duracion,
            int cantidad) {
        this.prescripcion = prescripcion;
        this.medicamento = medicamento;
        this.dosis = dosis;
        this.frecuencia = frecuencia;
        this.duracion = duracion;
        this.cantidad = cantidad;
    }

    public MedicamentoEntity getMedicamento() {
        return medicamento;
    }

    public String getDosis() {
        return dosis;
    }

    public String getFrecuencia() {
        return frecuencia;
    }

    public String getDuracion() {
        return duracion;
    }

    public int getCantidad() {
        return cantidad;
    }
}
