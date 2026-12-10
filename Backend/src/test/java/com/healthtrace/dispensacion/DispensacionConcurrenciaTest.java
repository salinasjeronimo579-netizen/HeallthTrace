package com.healthtrace.dispensacion;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import com.healthtrace.DatosDePrueba;
import com.healthtrace.TestcontainersConfiguration;
import com.healthtrace.dispensacion.service.DispensacionService;
import com.healthtrace.dispensacion.service.QrService;
import com.healthtrace.prescripciones.dto.request.CrearPrescripcionRequest;
import com.healthtrace.prescripciones.dto.request.ItemRequest;
import com.healthtrace.prescripciones.service.PrescripcionService;
import com.healthtrace.shared.exception.ConflictoException;

// PR-38: dos farmacias dispensan la misma prescripción al mismo tiempo; solo una puede lograrlo.
// Sin @Transactional: cada llamada confirma de verdad en la BD, como en producción.
// Por eso los datos usan nombres únicos ("conc") que no chocan con las demás pruebas.
@SpringBootTest
@ActiveProfiles("test")
@Import(TestcontainersConfiguration.class)
class DispensacionConcurrenciaTest {

    @Autowired
    DatosDePrueba datos;

    @Autowired
    PrescripcionService prescripcionService;

    @Autowired
    QrService qrService;

    @Autowired
    DispensacionService dispensacionService;

    @Autowired
    JdbcTemplate jdbc;

    @Test
    void segundaDispensacionSimultaneaEsRechazada() throws Exception {
        UUID medico = datos.medico("conc");
        UUID paciente = datos.paciente("conc", datos.tipoDocumento("CONC"));
        UUID empleado = datos.empleadoFarmacia("conc", datos.farmacia("CONC-NIT"));
        UUID entrada = datos.entrada(paciente, medico);
        Integer medicamento = datos.medicamento("Medicamento concurrencia");
        UUID prescripcion = prescripcionService.crear(new CrearPrescripcionRequest(
                paciente,
                entrada,
                List.of(new ItemRequest(medicamento, "1", "diaria", "5 días", 5))), medico).id();
        String token = qrService.generar(prescripcion, paciente).token();

        // Las dos tareas esperan la misma señal para arrancar a la vez
        CountDownLatch salida = new CountDownLatch(1);
        Callable<String> intento = () -> {
            salida.await();
            try {
                dispensacionService.dispensar(token, empleado);
                return "ok";
            } catch (ConflictoException e) {
                return "409";
            }
        };

        ExecutorService hilos = Executors.newFixedThreadPool(2);
        List<Future<String>> resultados = new ArrayList<>();
        resultados.add(hilos.submit(intento));
        resultados.add(hilos.submit(intento));
        salida.countDown();

        List<String> obtenidos = new ArrayList<>();
        for (Future<String> resultado : resultados) {
            obtenidos.add(resultado.get());
        }
        hilos.shutdown();

        assertEquals(1, obtenidos.stream().filter("ok"::equals).count(), "solo una dispensación se completa");
        assertEquals(1, obtenidos.stream().filter("409"::equals).count(), "la otra recibe 409");
        assertEquals(1, jdbc.queryForObject(
                "SELECT count(*) FROM dispensaciones WHERE prescripcion_id = ?", Integer.class, prescripcion));
    }
}
