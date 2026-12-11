package com.healthtrace.usuarios.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.usuarios.dto.response.EspecialidadResponse;
import com.healthtrace.usuarios.dto.response.FarmaciaResponse;
import com.healthtrace.usuarios.dto.response.TipoDocumentoResponse;
import com.healthtrace.usuarios.repository.EspecialidadRepository;
import com.healthtrace.usuarios.repository.FarmaciaRepository;
import com.healthtrace.usuarios.repository.TipoDocumentoRepository;

// Listas de solo lectura para los selectores del formulario de usuario (UI-03)
@Service
@Transactional(readOnly = true)
public class CatalogoService {

    private final TipoDocumentoRepository tipoDocumentoRepository;
    private final EspecialidadRepository especialidadRepository;
    private final FarmaciaRepository farmaciaRepository;

    public CatalogoService(
            TipoDocumentoRepository tipoDocumentoRepository,
            EspecialidadRepository especialidadRepository,
            FarmaciaRepository farmaciaRepository) {
        this.tipoDocumentoRepository = tipoDocumentoRepository;
        this.especialidadRepository = especialidadRepository;
        this.farmaciaRepository = farmaciaRepository;
    }

    public List<TipoDocumentoResponse> listarTiposDocumento() {
        return tipoDocumentoRepository.findAll()
                .stream()
                .map(TipoDocumentoResponse::from)
                .toList();
    }

    public List<EspecialidadResponse> listarEspecialidades() {
        return especialidadRepository.findAll()
                .stream()
                .map(EspecialidadResponse::from)
                .toList();
    }

    public List<FarmaciaResponse> listarFarmacias() {
        return farmaciaRepository.findAll()
                .stream()
                .map(FarmaciaResponse::from)
                .toList();
    }
}
