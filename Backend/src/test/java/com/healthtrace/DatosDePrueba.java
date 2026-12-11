package com.healthtrace;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;

import com.healthtrace.historia.dto.request.CrearEntradaRequest;
import com.healthtrace.historia.service.EntradaService;
import com.healthtrace.usuarios.dto.request.CrearUsuarioRequest;
import com.healthtrace.usuarios.entity.RolUsuario;
import com.healthtrace.usuarios.service.UsuarioService;

// Ayudas para crear datos en las pruebas de prescripciones y dispensación.
// "sufijo" hace únicos correos, documentos y códigos (útil si los datos se confirman en la BD).
@Component
public class DatosDePrueba {

    private final JdbcTemplate jdbc;
    private final UsuarioService usuarioService;
    private final EntradaService entradaService;

    public DatosDePrueba(JdbcTemplate jdbc, UsuarioService usuarioService, EntradaService entradaService) {
        this.jdbc = jdbc;
        this.usuarioService = usuarioService;
        this.entradaService = entradaService;
    }

    public Integer tipoDocumento(String codigo) {
        return jdbc.queryForObject(
                "INSERT INTO tipos_documento (codigo, nombre) VALUES (?, 'Documento') "
                        + "ON CONFLICT (codigo) DO UPDATE SET nombre = tipos_documento.nombre RETURNING id", // CC ya viene de V3
                Integer.class,
                codigo);
    }

    public Integer medicamento(String nombre) {
        return jdbc.queryForObject(
                "INSERT INTO medicamentos (nombre, concentracion, presentacion) VALUES (?, '20 mg', 'cápsula') RETURNING id",
                Integer.class,
                nombre);
    }

    public UUID farmacia(String nit) {
        UUID id = UUID.randomUUID();
        jdbc.update("INSERT INTO farmacias (id, nombre, nit) VALUES (?, 'Farmacia', ?)", id, nit);
        return id;
    }

    public UUID medico(String sufijo) {
        return usuarioService.crear(new CrearUsuarioRequest(
                "Médico " + sufijo, "medico-" + sufijo + "@correo.com", "clave1234", RolUsuario.medico,
                null, null, null, null, "RM-" + sufijo, null, null), null).id();
    }

    public UUID paciente(String sufijo, Integer tipoDocumento) {
        return usuarioService.crear(new CrearUsuarioRequest(
                "Persona " + sufijo, "paciente-" + sufijo + "@correo.com", "clave1234", RolUsuario.paciente,
                tipoDocumento, "DOC-" + sufijo, LocalDate.of(1990, 1, 1), null, null, null, null), null).id();
    }

    public UUID empleadoFarmacia(String sufijo, UUID farmaciaId) {
        return usuarioService.crear(new CrearUsuarioRequest(
                "Empleado " + sufijo, "farmacia-" + sufijo + "@correo.com", "clave1234", RolUsuario.farmacia,
                null, null, null, null, null, null, farmaciaId), null).id();
    }

    public UUID entrada(UUID pacienteId, UUID medicoId) {
        return entradaService.registrar(
                pacienteId,
                new CrearEntradaRequest("Consulta", "Diagnóstico", "Tratamiento", null),
                medicoId).id();
    }

    // Simula un JWT válido con el id (sub) y el rol dados, sin pasar por el login
    public static RequestPostProcessor como(UUID id, String rol) {
        return jwt()
                .jwt(token -> token.subject(id.toString()))
                .authorities(new SimpleGrantedAuthority("ROLE_" + rol));
    }
}
