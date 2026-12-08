package com.healthtrace.usuarios.entity;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "medicos")
public class MedicoEntity {

    @Id
    private UUID usuarioId;

    @OneToOne
    @MapsId
    private UsuarioEntity usuario;

    private String registroMedico;

    @ManyToOne
    private EspecialidadEntity especialidad;

    protected MedicoEntity() {
    }

    public MedicoEntity(UsuarioEntity usuario, String registroMedico, EspecialidadEntity especialidad) {
        this.usuario = usuario;
        this.registroMedico = registroMedico;
        this.especialidad = especialidad;
    }
}
