package com.healthtrace.dispensacion;

import static com.healthtrace.DatosDePrueba.como;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.EntityManager;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.DatosDePrueba;
import com.healthtrace.TestcontainersConfiguration;
import com.healthtrace.prescripciones.dto.request.CrearPrescripcionRequest;
import com.healthtrace.prescripciones.dto.request.ItemRequest;
import com.healthtrace.prescripciones.service.PrescripcionService;
import com.jayway.jsonpath.JsonPath;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class DispensacionTest {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    DatosDePrueba datos;

    @Autowired
    PrescripcionService prescripcionService;

    @Autowired
    JdbcTemplate jdbc;

    @Autowired
    EntityManager entityManager;

    UUID medicoId;
    UUID pacienteId;
    UUID otroPacienteId;
    UUID empleadoId;
    UUID prescripcionId;

    @BeforeEach
    void crearDatos() {
        Integer cedula = datos.tipoDocumento("CC");
        medicoId = datos.medico("d1");
        pacienteId = datos.paciente("d1", cedula);
        otroPacienteId = datos.paciente("d2", cedula);
        empleadoId = datos.empleadoFarmacia("d1", datos.farmacia("900-1"));
        UUID entrada = datos.entrada(pacienteId, medicoId);
        Integer omeprazol = datos.medicamento("Omeprazol");
        prescripcionId = prescripcionService.crear(new CrearPrescripcionRequest(
                pacienteId,
                entrada,
                List.of(new ItemRequest(omeprazol, "20 mg", "cada 12 horas", "14 días", 28))), medicoId).id();
    }

    @Test
    void pacienteGeneraQrDe15MinutosYSoloSeGuardaElHash() throws Exception { // PR-20, PR-36, PR-37
        String respuesta = generarQr(prescripcionId, pacienteId)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String token = JsonPath.read(respuesta, "$.token");
        Instant expiraEn = Instant.parse(JsonPath.read(respuesta, "$.expiraEn"));

        long minutos = Duration.between(Instant.now(), expiraEn).toMinutes();
        assertTrue(minutos >= 14 && minutos <= 15, "debe vencer en 15 minutos");

        String guardado = jdbc.queryForObject(
                "SELECT token_hash FROM qr_tokens WHERE prescripcion_id = ?", String.class, prescripcionId);
        assertEquals(64, guardado.length());
        assertFalse(guardado.equals(token), "en la BD solo va el hash, nunca el token");
        assertFalse(token.contains("Omeprazol"), "el token no lleva datos médicos");
    }

    @Test
    void noSePuedeGenerarQrDeOtroPaciente() throws Exception { // PR-22
        generarQr(prescripcionId, otroPacienteId)
                .andExpect(status().isForbidden());
    }

    @Test
    void noSePuedeGenerarQrDePrescripcionVencida() throws Exception { // PR-43
        jdbc.update("UPDATE prescripciones SET vence_en = now() - interval '1 day' WHERE id = ?", prescripcionId);
        entityManager.clear();

        generarQr(prescripcionId, pacienteId)
                .andExpect(status().isGone())
                .andExpect(jsonPath("$.detail").value("Prescripción vencida"));
    }

    @Test
    void farmaciaValidaQrYSoloVeMedicamentoDosisYCantidad() throws Exception { // PR-23, PR-29
        String token = token(generarQr(prescripcionId, pacienteId));

        enviar("/api/v1/qr/validar", token, empleadoId, "FARMACIA")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.prescripcionId").value(prescripcionId.toString()))
                .andExpect(jsonPath("$.items[0].medicamento").value("Omeprazol 20 mg"))
                .andExpect(jsonPath("$.items[0].dosis").value("20 mg"))
                .andExpect(jsonPath("$.items[0].cantidad").value(28))
                .andExpect(jsonPath("$..diagnostico").isEmpty())
                .andExpect(jsonPath("$..motivo").isEmpty());
    }

    @Test
    void qrVencidoDa410() throws Exception { // PR-24
        String token = token(generarQr(prescripcionId, pacienteId));
        jdbc.update("UPDATE qr_tokens SET expira_en = now() - interval '1 minute' WHERE prescripcion_id = ?",
                prescripcionId);
        entityManager.clear();

        enviar("/api/v1/qr/validar", token, empleadoId, "FARMACIA")
                .andExpect(status().isGone())
                .andExpect(jsonPath("$.detail").value("Código vencido. Pide uno nuevo al paciente"));
    }

    @Test
    void tokenInexistenteDa404() throws Exception { // PR-25
        enviar("/api/v1/qr/validar", "token-que-no-existe", empleadoId, "FARMACIA")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Código no válido"));
    }

    @Test
    void generarUnQrNuevoAnulaElAnterior() throws Exception { // RN-04
        String viejo = token(generarQr(prescripcionId, pacienteId));
        String nuevo = token(generarQr(prescripcionId, pacienteId));

        enviar("/api/v1/qr/validar", viejo, empleadoId, "FARMACIA")
                .andExpect(status().isGone());
        enviar("/api/v1/qr/validar", nuevo, empleadoId, "FARMACIA")
                .andExpect(status().isOk());
    }

    @Test
    void dispensarSoloUnaVez() throws Exception { // PR-26, PR-27, PR-28, PR-21
        String token = token(generarQr(prescripcionId, pacienteId));

        enviar("/api/v1/dispensaciones", token, empleadoId, "FARMACIA")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.empleadoId").value(empleadoId.toString()));

        mockMvc.perform(get("/api/v1/me/prescripciones").with(como(pacienteId, "PACIENTE")))
                .andExpect(jsonPath("$[0].estado").value("dispensada"));

        enviar("/api/v1/dispensaciones", token, empleadoId, "FARMACIA")
                .andExpect(status().isConflict());
        enviar("/api/v1/qr/validar", token, empleadoId, "FARMACIA")
                .andExpect(status().isConflict());
        generarQr(prescripcionId, pacienteId)
                .andExpect(status().isConflict());
    }

    @Test
    void cadaRolSoloHaceLoSuyo() throws Exception {
        String token = token(generarQr(prescripcionId, pacienteId));

        enviar("/api/v1/qr/validar", token, pacienteId, "PACIENTE")
                .andExpect(status().isForbidden());
        enviar("/api/v1/dispensaciones", token, medicoId, "MEDICO")
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/prescripciones/{id}/qr", prescripcionId).with(como(empleadoId, "FARMACIA")))
                .andExpect(status().isForbidden());
    }

    private ResultActions generarQr(UUID prescripcion, UUID paciente) throws Exception {
        return mockMvc.perform(post("/api/v1/prescripciones/{id}/qr", prescripcion).with(como(paciente, "PACIENTE")));
    }

    private ResultActions enviar(String url, String token, UUID usuario, String rol) throws Exception {
        return mockMvc.perform(post(url)
                .with(como(usuario, rol))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\": \"" + token + "\"}"));
    }

    private static String token(ResultActions respuesta) throws Exception {
        return JsonPath.read(respuesta.andReturn().getResponse().getContentAsString(), "$.token");
    }
}
