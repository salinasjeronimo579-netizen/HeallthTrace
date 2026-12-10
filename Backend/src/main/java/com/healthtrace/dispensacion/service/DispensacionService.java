package com.healthtrace.dispensacion.service;

import java.util.UUID;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.dispensacion.dto.response.DispensacionResponse;
import com.healthtrace.dispensacion.dto.response.ValidacionQrResponse;
import com.healthtrace.dispensacion.entity.DispensacionEntity;
import com.healthtrace.dispensacion.entity.QrTokenEntity;
import com.healthtrace.dispensacion.repository.DispensacionRepository;
import com.healthtrace.dispensacion.repository.QrTokenRepository;
import com.healthtrace.prescripciones.service.PrescripcionService;
import com.healthtrace.shared.event.AccionAuditada;
import com.healthtrace.shared.exception.ConflictoException;
import com.healthtrace.shared.exception.RecursoNoEncontradoException;
import com.healthtrace.shared.exception.RecursoVencidoException;

@Service
public class DispensacionService {

    private final QrTokenRepository qrTokenRepository;
    private final DispensacionRepository dispensacionRepository;
    private final PrescripcionService prescripcionService;
    private final ApplicationEventPublisher eventos;

    public DispensacionService(
            QrTokenRepository qrTokenRepository,
            DispensacionRepository dispensacionRepository,
            PrescripcionService prescripcionService,
            ApplicationEventPublisher eventos) {
        this.qrTokenRepository = qrTokenRepository;
        this.dispensacionRepository = dispensacionRepository;
        this.prescripcionService = prescripcionService;
        this.eventos = eventos;
    }

    // CU-10: la farmacia escanea el QR y ve solo medicamento, dosis y cantidad
    @Transactional(readOnly = true)
    public ValidacionQrResponse validar(String token) {
        QrTokenEntity qr = qrTokenRepository.findByTokenHash(QrService.hash(token))
                .orElseThrow(() -> new RecursoNoEncontradoException("Código no válido"));
        verificarQr(qr);
        return new ValidacionQrResponse(
                qr.getPrescripcionId(),
                prescripcionService.obtenerParaFarmacia(qr.getPrescripcionId()));
    }

    // CU-11: registra la entrega. Todo en una transacción: si algo falla, no queda nada a medias.
    @Transactional
    public DispensacionResponse dispensar(String token, UUID empleadoId) {
        // Bloquea la fila del QR: un segundo intento simultáneo espera aquí y luego lo ve usado
        QrTokenEntity qr = qrTokenRepository.buscarParaActualizar(QrService.hash(token))
                .orElseThrow(() -> new RecursoNoEncontradoException("Código no válido"));
        verificarQr(qr);

        prescripcionService.marcarDispensada(qr.getPrescripcionId()); // también bloquea y revisa la prescripción
        qr.marcarUsado();
        DispensacionEntity dispensacion = new DispensacionEntity(qr.getPrescripcionId(), qr, empleadoId);
        dispensacionRepository.saveAndFlush(dispensacion); // UNIQUE(prescripcion_id) es la última defensa

        eventos.publishEvent(new AccionAuditada(
                empleadoId,
                "DISPENSAR",
                "dispensaciones",
                dispensacion.getId()));
        return DispensacionResponse.from(dispensacion);
    }

    private static void verificarQr(QrTokenEntity qr) {
        if (qr.estaUsado()) {
            throw new ConflictoException("Esta prescripción ya fue dispensada"); // RN-03
        }
        if (qr.estaRevocado()) {
            throw new RecursoVencidoException("Código reemplazado por uno más nuevo. Pide el último al paciente");
        }
        if (qr.estaVencido()) {
            throw new RecursoVencidoException("Código vencido. Pide uno nuevo al paciente"); // RN-04
        }
    }
}
