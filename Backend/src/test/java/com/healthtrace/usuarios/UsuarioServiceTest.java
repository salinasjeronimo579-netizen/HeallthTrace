package com.healthtrace.usuarios;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.TestcontainersConfiguration;
import com.healthtrace.shared.exception.ConflictoException;
import com.healthtrace.shared.exception.DatosInvalidosException;
import com.healthtrace.usuarios.dto.request.CrearUsuarioRequest;
import com.healthtrace.usuarios.dto.response.UsuarioResponse;
import com.healthtrace.usuarios.entity.RolUsuario;
import com.healthtrace.usuarios.repository.UsuarioRepository;
import com.healthtrace.usuarios.service.PacienteService;
import com.healthtrace.usuarios.service.UsuarioService;

@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
@Transactional // cada prueba se deshace al terminar
class UsuarioServiceTest {

    @Autowired UsuarioService usuarioService;
    @Autowired PacienteService pacienteService;
    @Autowired UsuarioRepository usuarioRepository;
    @Autowired JdbcTemplate jdbc;

    Integer cedula;

    @BeforeEach
    void crearTipoDocumento() {
        cedula = jdbc.queryForObject(
                "INSERT INTO tipos_documento (codigo, nombre) VALUES ('CC', 'Cédula') ON CONFLICT (codigo) DO UPDATE SET nombre = EXCLUDED.nombre RETURNING id", Integer.class);
    }

    CrearUsuarioRequest paciente(String email, String documento) {
        return new CrearUsuarioRequest("Ana Pérez", email, "clave1234", RolUsuario.paciente,
                cedula, documento, LocalDate.of(1990, 5, 14), null, null, null, null);
    }

    @Test
    void creaPacienteActivoConContrasenaCifrada() { // PR-06, PR-09
        UsuarioResponse creado = usuarioService.crear(paciente("Ana@Correo.com", "123"), null);

        assertTrue(creado.activo());
        assertTrue(creado.createdAt() != null, "la respuesta debe traer la fecha de creación");
        assertEquals("ana@correo.com", creado.email());
        String hash = usuarioRepository.findById(creado.id()).orElseThrow().getPasswordHash();
        assertTrue(hash.startsWith("$2"), "debe ser un hash bcrypt");
        assertEquals(1, pacienteService.buscar("123").size());
    }

    @Test
    void rechazaCorreoYDocumentoRepetidos() { // PR-07
        usuarioService.crear(paciente("ana@correo.com", "123"), null);

        assertThrows(ConflictoException.class, () ->
                usuarioService.crear(paciente("ANA@correo.com", "999"), null));
        assertThrows(ConflictoException.class, () ->
                usuarioService.crear(paciente("otra@correo.com", "123"), null));
    }

    @Test
    void pacienteSinDocumentoEsInvalido() {
        assertThrows(DatosInvalidosException.class, () ->
                usuarioService.crear(paciente("ana@correo.com", " "), null));
    }

    @Test
    void desactivaUnaCuenta() { // PR-08
        UsuarioResponse creado = usuarioService.crear(paciente("ana@correo.com", "123"), null);

        assertFalse(usuarioService.cambiarEstado(creado.id(), false, null).activo());
    }
}
