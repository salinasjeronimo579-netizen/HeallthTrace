package com.healthtrace.prescripciones;

import static com.healthtrace.DatosDePrueba.como;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import jakarta.persistence.EntityManager;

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
import com.healthtrace.prescripciones.dto.response.PrescripcionResponse;
import com.healthtrace.prescripciones.service.PrescripcionService;
import com.healthtrace.shared.exception.AccesoDenegadoException;
import com.healthtrace.shared.exception.ConflictoException;
import com.healthtrace.shared.exception.RecursoVencidoException;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class PrescripcionTest {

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
    UUID entradaId;
    Integer omeprazol;

    @BeforeEach
    void crearDatos() {
        Integer cedula = datos.tipoDocumento("CC");
        medicoId = datos.medico("p1");
        pacienteId = datos.paciente("p1", cedula);
        otroPacienteId = datos.paciente("p2", cedula);
        entradaId = datos.entrada(pacienteId, medicoId);
        omeprazol = datos.medicamento("Omeprazol");
    }

    @Test
    void medicoCreaPrescripcionActivaQueVenceEn30Dias() throws Exception { // PR-15, RN-04
        crear(cuerpo(pacienteId, entradaId, item(omeprazol)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("activa"))
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].medicamento.nombre").value("Omeprazol"));

        PrescripcionResponse creada = prescripcionService.listarDelPaciente(pacienteId).get(0);
        Duration vigencia = Duration.between(creada.createdAt(), creada.venceEn());
        assertTrue(Math.abs(vigencia.toMinutes() - Duration.ofDays(30).toMinutes()) <= 1);
    }

    @Test
    void sinMedicamentosDa400() throws Exception { // PR-16
        crear(cuerpo(pacienteId, entradaId, ""))
                .andExpect(status().isBadRequest());
    }

    @Test
    void itemInvalidoDa400() throws Exception {
        crear(cuerpo(pacienteId, entradaId, """
                {"medicamentoId": %d, "dosis": "", "frecuencia": "cada 8 horas", "duracion": "7 días", "cantidad": 0}
                """.formatted(omeprazol)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void medicamentoInexistenteDa404() throws Exception {
        crear(cuerpo(pacienteId, entradaId, item(999999)))
                .andExpect(status().isNotFound());
    }

    @Test
    void entradaDeOtroPacienteDa400() throws Exception {
        crear(cuerpo(otroPacienteId, entradaId, item(omeprazol)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void pacienteNoPuedeCrearPrescripciones() throws Exception {
        mockMvc.perform(post("/api/v1/prescripciones")
                        .with(como(pacienteId, "PACIENTE"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(cuerpo(pacienteId, entradaId, item(omeprazol))))
                .andExpect(status().isForbidden());
    }

    @Test
    void pacienteVeSusPrescripcionesConEstado() throws Exception { // PR-19
        UUID vieja = crearPrescripcion(pacienteId);
        crearPrescripcion(pacienteId);
        vencer(vieja);

        mockMvc.perform(get("/api/v1/me/prescripciones").with(como(pacienteId, "PACIENTE")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].estado").value("activa"))
                .andExpect(jsonPath("$[1].estado").value("vencida"));

        mockMvc.perform(get("/api/v1/me/prescripciones").with(como(otroPacienteId, "PACIENTE")))
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void medicoBuscaMedicamentos() throws Exception {
        mockMvc.perform(get("/api/v1/medicamentos").param("q", "omep").with(como(medicoId, "MEDICO")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].nombre").value("Omeprazol"));
    }

    @Test
    void reglasAntesDeGenerarQr() { // PR-21, PR-22, PR-43
        UUID prescripcion = crearPrescripcion(pacienteId);

        assertThrows(AccesoDenegadoException.class, () ->
                prescripcionService.verificarParaQr(prescripcion, otroPacienteId));

        vencer(prescripcion);
        assertThrows(RecursoVencidoException.class, () ->
                prescripcionService.verificarParaQr(prescripcion, pacienteId));

        UUID otra = crearPrescripcion(pacienteId);
        prescripcionService.marcarDispensada(otra);
        assertThrows(ConflictoException.class, () ->
                prescripcionService.verificarParaQr(otra, pacienteId));
        assertThrows(ConflictoException.class, () ->
                prescripcionService.marcarDispensada(otra)); // RN-03: solo una vez
    }

    @Test
    void farmaciaSoloRecibeMedicamentoDosisYCantidad() { // RN-02
        UUID prescripcion = crearPrescripcion(pacienteId);

        var items = prescripcionService.obtenerParaFarmacia(prescripcion);
        assertEquals("Omeprazol 20 mg", items.get(0).medicamento());
        assertTrue(items.get(0).getClass().getRecordComponents().length == 3);
    }

    // Cambia la fecha con SQL y limpia la caché de Hibernate para que vuelva a leer de la BD
    private void vencer(UUID prescripcion) {
        jdbc.update("UPDATE prescripciones SET vence_en = now() - interval '1 day' WHERE id = ?", prescripcion);
        entityManager.clear();
    }

    private UUID crearPrescripcion(UUID paciente) {
        return prescripcionService.crear(new CrearPrescripcionRequest(
                paciente,
                entradaId,
                List.of(new ItemRequest(omeprazol, "20 mg", "cada 12 horas", "14 días", 28))), medicoId).id();
    }

    private ResultActions crear(String json) throws Exception {
        return mockMvc.perform(post("/api/v1/prescripciones")
                .with(como(medicoId, "MEDICO"))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }

    private static String cuerpo(UUID paciente, UUID entrada, String items) {
        return """
                {"pacienteId": "%s", "entradaClinicaId": "%s", "items": [%s]}
                """.formatted(paciente, entrada, items);
    }

    private static String item(Integer medicamentoId) {
        return """
                {"medicamentoId": %d, "dosis": "20 mg", "frecuencia": "cada 12 horas", "duracion": "14 días", "cantidad": 28}
                """.formatted(medicamentoId);
    }
}
