package com.healthtrace.usuarios.dto.request;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

import com.healthtrace.usuarios.entity.RolUsuario;

public record CrearUsuarioRequest(
        @NotBlank String nombre,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 8) String password,
        @NotNull RolUsuario rol,

        // Solo para paciente (el servicio valida que vengan)
        Integer tipoDocumentoId,
        String documento,
        @Past LocalDate fechaNacimiento,
        String telefono,

        // Solo para médico
        String registroMedico,
        Integer especialidadId,

        // Solo para empleado de farmacia
        UUID farmaciaId
) {
}
