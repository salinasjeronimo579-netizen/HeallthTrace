package com.healthtrace.historia;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.TestcontainersConfiguration;
import com.healthtrace.historia.dto.request.CrearEntradaRequest;
import com.healthtrace.historia.service.EntradaService;
import com.healthtrace.usuarios.dto.request.CrearUsuarioRequest;
import com.healthtrace.usuarios.entity.RolUsuario;
import com.healthtrace.usuarios.service.UsuarioService;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class EntradaTest {

    static final String ENTRADA = """
            {"motivo": "Dolor abdominal", "diagnostico": "Gastritis", "tratamiento": "Dieta y omeprazol"}
            """;

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UsuarioService usuarioService;

    @Autowired
    EntradaService entradaService;

    @Autowired
    JdbcTemplate jdbc;

    UUID medicoId;
    UUID pacienteId;
    UUID otroPacienteId;

    @BeforeEach
    void crearUsuarios() {
        Integer cedula = jdbc.queryForObject(
                "INSERT INTO tipos_documento (codigo, nombre) VALUES ('CC', 'Cédula') ON CONFLICT (codigo) DO UPDATE SET nombre = EXCLUDED.nombre RETURNING id",
                Integer.class);
        medicoId = usuarioService.crear(new CrearUsuarioRequest(
                "Dra. Laura", "medico@correo.com", "clave1234", RolUsuario.medico,
                null, null, null, null, "RM-1", null, null), null).id();
        pacienteId = crearPaciente("ana@correo.com", "111", cedula);
        otroPacienteId = crearPaciente("luis@correo.com", "222", cedula);
    }

    @Test
    void medicoRegistraEntradaConSuAutoria() throws Exception { // PR-12
        registrar(pacienteId, ENTRADA)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.medicoId").value(medicoId.toString()))
                .andExpect(jsonPath("$.createdAt").exists());
    }

    @Test
    void camposVaciosDan400() throws Exception { // PR-13
        registrar(pacienteId, """
                {"motivo": "", "diagnostico": "Gastritis", "tratamiento": ""}
                """)
                .andExpect(status().isBadRequest());
    }

    @Test
    void pacienteInexistenteDa404() throws Exception {
        registrar(UUID.randomUUID(), ENTRADA)
                .andExpect(status().isNotFound());
    }

    @Test
    void historialMuestraLaMasRecientePrimero() throws Exception { // PR-14
        crearEntrada(pacienteId, "Primera");
        crearEntrada(pacienteId, "Segunda");

        mockMvc.perform(get("/api/v1/pacientes/{id}/entradas", pacienteId).with(como(medicoId, "MEDICO")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].motivo").value("Segunda"));
    }

    @Test
    void pacienteSoloVeSusEntradas() throws Exception { // PR-17
        crearEntrada(pacienteId, "De Ana");
        crearEntrada(otroPacienteId, "De Luis");

        mockMvc.perform(get("/api/v1/me/entradas").with(como(pacienteId, "PACIENTE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].motivo").value("De Ana"));
    }

    @Test
    void correccionNoPuedeApuntarAEntradaDeOtroPaciente() throws Exception {
        UUID entradaDeLuis = crearEntrada(otroPacienteId, "De Luis");

        registrar(pacienteId, """
                {"motivo": "Corrige", "diagnostico": "X", "tratamiento": "Y", "entradaPreviaId": "%s"}
                """.formatted(entradaDeLuis))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminYFarmaciaNoVenHistoriales() throws Exception { // PR-33, PR-34
        mockMvc.perform(get("/api/v1/pacientes/{id}/entradas", pacienteId).with(como(medicoId, "ADMIN")))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/pacientes/{id}/entradas", pacienteId).with(como(medicoId, "FARMACIA")))
                .andExpect(status().isForbidden());
    }

    @Test
    void noExisteEndpointParaEditar() throws Exception { // PR-32
        mockMvc.perform(put("/api/v1/pacientes/{id}/entradas", pacienteId)
                        .with(como(medicoId, "MEDICO"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(ENTRADA))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    void triggerBloqueaUpdate() { // PR-30
        UUID id = crearEntrada(pacienteId, "Original");

        assertThrows(DataAccessException.class, () ->
                jdbc.update("UPDATE entradas_clinicas SET diagnostico = 'Cambiado' WHERE id = ?", id));
    }

    @Test
    void triggerBloqueaDelete() { // PR-31
        UUID id = crearEntrada(pacienteId, "Original");

        assertThrows(DataAccessException.class, () ->
                jdbc.update("DELETE FROM entradas_clinicas WHERE id = ?", id));
    }

    private UUID crearPaciente(String email, String documento, Integer tipoDocumento) {
        return usuarioService.crear(new CrearUsuarioRequest(
                "Paciente " + documento, email, "clave1234", RolUsuario.paciente,
                tipoDocumento, documento, LocalDate.of(1990, 1, 1), null, null, null, null), null).id();
    }

    private UUID crearEntrada(UUID paciente, String motivo) {
        return entradaService.registrar(
                paciente,
                new CrearEntradaRequest(motivo, "Diagnóstico", "Tratamiento", null),
                medicoId).id();
    }

    private ResultActions registrar(UUID paciente, String json) throws Exception {
        return mockMvc.perform(post("/api/v1/pacientes/{id}/entradas", paciente)
                .with(como(medicoId, "MEDICO"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }

    private static RequestPostProcessor como(UUID id, String rol) {
        return jwt()
                .jwt(token -> token.subject(id.toString()))
                .authorities(new SimpleGrantedAuthority("ROLE_" + rol));
    }
}
