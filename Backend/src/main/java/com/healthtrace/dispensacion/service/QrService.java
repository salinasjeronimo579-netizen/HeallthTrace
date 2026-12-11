package com.healthtrace.dispensacion.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.dispensacion.dto.response.QrResponse;
import com.healthtrace.dispensacion.entity.QrTokenEntity;
import com.healthtrace.dispensacion.repository.QrTokenRepository;
import com.healthtrace.prescripciones.service.PrescripcionService;
import com.healthtrace.shared.event.AccionAuditada;

@Service
public class QrService {

    private static final SecureRandom ALEATORIO = new SecureRandom();

    private final QrTokenRepository qrTokenRepository;
    private final PrescripcionService prescripcionService;
    private final ApplicationEventPublisher eventos;
    private final Duration vigencia;

    public QrService(
            QrTokenRepository qrTokenRepository,
            PrescripcionService prescripcionService,
            ApplicationEventPublisher eventos,
            @Value("${vigencia.qr-minutos}") int vigenciaMinutos) {
        this.qrTokenRepository = qrTokenRepository;
        this.prescripcionService = prescripcionService;
        this.eventos = eventos;
        this.vigencia = Duration.ofMinutes(vigenciaMinutos);
    }

    // CU-09: el paciente genera un QR para una prescripción suya, activa y no vencida.
    @Transactional
    public QrResponse generar(UUID prescripcionId, UUID pacienteId) {
        prescripcionService.verificarParaQr(prescripcionId, pacienteId);

        Instant ahora = Instant.now();
        qrTokenRepository.revocarVigentes(prescripcionId, ahora); // los QR anteriores dejan de servir

        String token = generarToken();
        Instant expiraEn = ahora.plus(vigencia);
        QrTokenEntity qr = new QrTokenEntity(prescripcionId, hash(token), expiraEn);
        qrTokenRepository.saveAndFlush(qr);

        eventos.publishEvent(new AccionAuditada(pacienteId, "GENERAR_QR", "qr_tokens", qr.getId()));
        // El token solo se entrega aquí, una vez. En la BD queda únicamente su hash.
        return new QrResponse(token, expiraEn);
    }

    // 32 bytes aleatorios en Base64 URL: un texto opaco sin ningún dato médico (RNF-07)
    private static String generarToken() {
        byte[] bytes = new byte[32];
        ALEATORIO.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    // SHA-256 en hexadecimal (64 caracteres). Mismo token → mismo hash, así se busca sin guardar el token.
    static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 no disponible", e); // todo Java lo trae: no debería pasar
        }
    }
}
