package com.healthtrace.usuarios.entity;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "pacientes")
public class PacienteEntity {

    @Id
    private UUID usuarioId;

    @OneToOne
    @MapsId // la PK de pacientes es el mismo id del usuario
    private UsuarioEntity usuario;

    @ManyToOne
    private TipoDocumentoEntity tipoDocumento;

    private String documento;
    private LocalDate fechaNacimiento;
    private String telefono;
}
