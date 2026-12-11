package com.healthtrace.usuarios.entity;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "empleados_farmacia")
public class EmpleadoFarmaciaEntity {

    @Id
    private UUID usuarioId;

    @OneToOne
    @MapsId
    private UsuarioEntity usuario;

    @ManyToOne
    private FarmaciaEntity farmacia;

    protected EmpleadoFarmaciaEntity() {
    }

    public EmpleadoFarmaciaEntity(UsuarioEntity usuario, FarmaciaEntity farmacia) {
        this.usuario = usuario;
        this.farmacia = farmacia;
    }
}
