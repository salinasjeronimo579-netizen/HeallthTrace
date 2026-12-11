package com.healthtrace.prescripciones.service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.historia.service.EntradaService;
import com.healthtrace.prescripciones.dto.request.CrearPrescripcionRequest;
import com.healthtrace.prescripciones.dto.request.ItemRequest;
import com.healthtrace.prescripciones.dto.response.ItemFarmaciaResponse;
import com.healthtrace.prescripciones.dto.response.ItemResponse;
import com.healthtrace.prescripciones.dto.response.MedicamentoResponse;
import com.healthtrace.prescripciones.dto.response.PrescripcionResponse;
import com.healthtrace.prescripciones.entity.EstadoPrescripcion;
import com.healthtrace.prescripciones.entity.MedicamentoEntity;
import com.healthtrace.prescripciones.entity.PrescripcionEntity;
import com.healthtrace.prescripciones.entity.PrescripcionItemEntity;
import com.healthtrace.prescripciones.repository.MedicamentoRepository;
import com.healthtrace.prescripciones.repository.PrescripcionItemRepository;
import com.healthtrace.prescripciones.repository.PrescripcionRepository;
import com.healthtrace.shared.event.AccionAuditada;
import com.healthtrace.shared.exception.AccesoDenegadoException;
import com.healthtrace.shared.exception.ConflictoException;
import com.healthtrace.shared.exception.RecursoNoEncontradoException;
import com.healthtrace.shared.exception.RecursoVencidoException;
import com.healthtrace.usuarios.service.PacienteService;

@Service
public class PrescripcionService {

    private final PrescripcionRepository prescripcionRepository;
    private final PrescripcionItemRepository itemRepository;
    private final MedicamentoRepository medicamentoRepository;
    private final PacienteService pacienteService;
    private final EntradaService entradaService;
    private final ApplicationEventPublisher eventos;
    private final Duration vigencia;

    public PrescripcionService(
            PrescripcionRepository prescripcionRepository,
            PrescripcionItemRepository itemRepository,
            MedicamentoRepository medicamentoRepository,
            PacienteService pacienteService,
            EntradaService entradaService,
            ApplicationEventPublisher eventos,
            @Value("${vigencia.prescripcion-dias}") int vigenciaDias) {
        this.prescripcionRepository = prescripcionRepository;
        this.itemRepository = itemRepository;
        this.medicamentoRepository = medicamentoRepository;
        this.pacienteService = pacienteService;
        this.entradaService = entradaService;
        this.eventos = eventos;
        this.vigencia = Duration.ofDays(vigenciaDias);
    }

    // CU-07: el médico crea la prescripción con sus medicamentos. Queda "activa" y vence en 30 días (RN-04).
    @Transactional
    public PrescripcionResponse crear(CrearPrescripcionRequest request, UUID medicoId) {
        pacienteService.verificarExiste(request.pacienteId());
        entradaService.verificarPertenece(request.entradaClinicaId(), request.pacienteId());

        PrescripcionEntity prescripcion = new PrescripcionEntity(
                request.entradaClinicaId(),
                request.pacienteId(),
                medicoId,
                Instant.now().plus(vigencia));
        prescripcionRepository.saveAndFlush(prescripcion);

        for (ItemRequest item : request.items()) {
            MedicamentoEntity medicamento = medicamentoRepository.findById(item.medicamentoId())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Medicamento no encontrado"));
            itemRepository.save(new PrescripcionItemEntity(
                    prescripcion,
                    medicamento,
                    item.dosis().trim(),
                    item.frecuencia().trim(),
                    item.duracion().trim(),
                    item.cantidad()));
        }

        eventos.publishEvent(new AccionAuditada(
                medicoId,
                "CREAR_PRESCRIPCION",
                "prescripciones",
                prescripcion.getId()));
        return aResponse(prescripcion);
    }

    // CU-08: el paciente ve sus prescripciones (activas, dispensadas y vencidas), la más reciente primero
    @Transactional(readOnly = true)
    public List<PrescripcionResponse> listarDelPaciente(UUID pacienteId) {
        return prescripcionRepository.findByPacienteIdOrderByCreatedAtDesc(pacienteId)
                .stream()
                .map(this::aResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MedicamentoResponse> buscarMedicamentos(String texto) {
        return medicamentoRepository.findByNombreContainingIgnoreCaseOrderByNombre(texto.trim())
                .stream()
                .map(MedicamentoResponse::from)
                .toList();
    }

    // ===== Usados por el módulo dispensacion =====

    // CU-09: antes de generar un QR. Debe ser del paciente (403), activa (409) y no vencida (410).
    @Transactional(readOnly = true)
    public void verificarParaQr(UUID prescripcionId, UUID pacienteId) {
        PrescripcionEntity prescripcion = buscar(prescripcionId);
        if (!prescripcion.getPacienteId().equals(pacienteId)) {
            throw new AccesoDenegadoException("No tienes permiso para ver esta prescripción");
        }
        verificarDispensable(prescripcion);
    }

    // CU-10: lo que ve la farmacia al validar el QR. Solo medicamento, dosis y cantidad (RN-02).
    @Transactional(readOnly = true)
    public List<ItemFarmaciaResponse> obtenerParaFarmacia(UUID prescripcionId) {
        verificarDispensable(buscar(prescripcionId));
        return itemRepository.findByPrescripcionId(prescripcionId)
                .stream()
                .map(ItemFarmaciaResponse::from)
                .toList();
    }

    // CU-11: se llama dentro de la transacción de la dispensación. El bloqueo pesimista hace que,
    // si hay dos intentos a la vez, el segundo espere y luego vea que ya fue dispensada (RN-03).
    @Transactional
    public void marcarDispensada(UUID prescripcionId) {
        PrescripcionEntity prescripcion = prescripcionRepository.buscarParaActualizar(prescripcionId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Prescripción no encontrada"));
        verificarDispensable(prescripcion);
        prescripcion.marcarDispensada();
    }

    // ===== Privados =====

    private void verificarDispensable(PrescripcionEntity prescripcion) {
        if (prescripcion.getEstado() == EstadoPrescripcion.dispensada) {
            throw new ConflictoException("Esta prescripción ya fue dispensada"); // RN-03
        }
        if (prescripcion.estaVencida()) {
            throw new RecursoVencidoException("Prescripción vencida"); // RN-04
        }
    }

    private PrescripcionEntity buscar(UUID id) {
        return prescripcionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Prescripción no encontrada"));
    }

    private PrescripcionResponse aResponse(PrescripcionEntity p) {
        List<ItemResponse> items = itemRepository.findByPrescripcionId(p.getId())
                .stream()
                .map(ItemResponse::from)
                .toList();
        return new PrescripcionResponse(
                p.getId(),
                p.getPacienteId(),
                p.getMedicoId(),
                p.getEntradaClinicaId(),
                estadoVisible(p),
                p.getVenceEn(),
                p.getCreatedAt(),
                items);
    }

    // En la BD solo existen "activa" y "dispensada"; "vencida" se calcula
    private static String estadoVisible(PrescripcionEntity p) {
        if (p.getEstado() == EstadoPrescripcion.dispensada) {
            return "dispensada";
        }
        return p.estaVencida() ? "vencida" : "activa";
    }
}
