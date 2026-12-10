package com.healthtrace.usuarios.service;

import java.util.List;
import java.util.UUID;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.shared.event.AccionAuditada;
import com.healthtrace.shared.exception.ConflictoException;
import com.healthtrace.shared.exception.CredencialesInvalidasException;
import com.healthtrace.shared.exception.CuentaInactivaException;
import com.healthtrace.shared.exception.DatosInvalidosException;
import com.healthtrace.shared.exception.RecursoNoEncontradoException;
import com.healthtrace.usuarios.dto.request.ActualizarUsuarioRequest;
import com.healthtrace.usuarios.dto.request.CrearUsuarioRequest;
import com.healthtrace.usuarios.dto.response.UsuarioResponse;
import com.healthtrace.usuarios.entity.EmpleadoFarmaciaEntity;
import com.healthtrace.usuarios.entity.EspecialidadEntity;
import com.healthtrace.usuarios.entity.FarmaciaEntity;
import com.healthtrace.usuarios.entity.MedicoEntity;
import com.healthtrace.usuarios.entity.PacienteEntity;
import com.healthtrace.usuarios.entity.TipoDocumentoEntity;
import com.healthtrace.usuarios.entity.UsuarioEntity;
import com.healthtrace.usuarios.repository.EmpleadoFarmaciaRepository;
import com.healthtrace.usuarios.repository.EspecialidadRepository;
import com.healthtrace.usuarios.repository.FarmaciaRepository;
import com.healthtrace.usuarios.repository.MedicoRepository;
import com.healthtrace.usuarios.repository.PacienteRepository;
import com.healthtrace.usuarios.repository.TipoDocumentoRepository;
import com.healthtrace.usuarios.repository.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PacienteRepository pacienteRepository;
    private final MedicoRepository medicoRepository;
    private final EmpleadoFarmaciaRepository empleadoFarmaciaRepository;
    private final TipoDocumentoRepository tipoDocumentoRepository;
    private final EspecialidadRepository especialidadRepository;
    private final FarmaciaRepository farmaciaRepository;
    private final PasswordEncoder passwordEncoder;
    private final ApplicationEventPublisher eventos;

    // Spring pasa cada dependencia por el constructor (inyección de dependencias)
    public UsuarioService(
            UsuarioRepository usuarioRepository,
            PacienteRepository pacienteRepository,
            MedicoRepository medicoRepository,
            EmpleadoFarmaciaRepository empleadoFarmaciaRepository,
            TipoDocumentoRepository tipoDocumentoRepository,
            EspecialidadRepository especialidadRepository,
            FarmaciaRepository farmaciaRepository,
            PasswordEncoder passwordEncoder,
            ApplicationEventPublisher eventos) {
        this.usuarioRepository = usuarioRepository;
        this.pacienteRepository = pacienteRepository;
        this.medicoRepository = medicoRepository;
        this.empleadoFarmaciaRepository = empleadoFarmaciaRepository;
        this.tipoDocumentoRepository = tipoDocumentoRepository;
        this.especialidadRepository = especialidadRepository;
        this.farmaciaRepository = farmaciaRepository;
        this.passwordEncoder = passwordEncoder;
        this.eventos = eventos;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll()
                .stream()
                .map(UsuarioResponse::from)
                .toList();
    }

    // Crea el usuario y, según el rol, su perfil. Si algo falla, @Transactional deshace todo.
    // actorId: el administrador que hace la acción (viene del JWT)
    @Transactional
    public UsuarioResponse crear(CrearUsuarioRequest request, UUID actorId) {
        String email = normalizarEmail(request.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw new ConflictoException("El correo ya está registrado");
        }

        UsuarioEntity usuario = new UsuarioEntity(
                request.nombre().trim(),
                email,
                passwordEncoder.encode(request.password()),
                request.rol());
        usuarioRepository.saveAndFlush(usuario); // flush: escribe ya en la BD para que createdAt tenga valor

        switch (request.rol()) {
            case paciente -> crearPaciente(usuario, request);
            case medico -> crearMedico(usuario, request);
            case farmacia -> crearEmpleadoFarmacia(usuario, request);
            case admin -> { } // el administrador solo existe en la tabla usuarios
        }
        auditar(actorId, "CREAR_USUARIO", usuario.getId());
        return UsuarioResponse.from(usuario);
    }

    @Transactional
    public UsuarioResponse actualizar(UUID id, ActualizarUsuarioRequest request, UUID actorId) {
        UsuarioEntity usuario = buscar(id);
        String email = normalizarEmail(request.email());
        if (usuarioRepository.existsByEmailAndIdNot(email, id)) {
            throw new ConflictoException("El correo ya está registrado");
        }
        usuario.setNombre(request.nombre().trim());
        usuario.setEmail(email);
        auditar(actorId, "ACTUALIZAR_USUARIO", id);
        // No hace falta save: JPA guarda los cambios al cerrar la transacción
        return UsuarioResponse.from(usuario);
    }

    // Activar o desactivar: una cuenta inactiva no puede iniciar sesión (CU-01, PR-08)
    @Transactional
    public UsuarioResponse cambiarEstado(UUID id, boolean activo, UUID actorId) {
        UsuarioEntity usuario = buscar(id);
        usuario.setActivo(activo);
        auditar(actorId, activo ? "ACTIVAR_USUARIO" : "DESACTIVAR_USUARIO", id);
        return UsuarioResponse.from(usuario);
    }

    // Usado por el módulo auth en el login (CU-01). Mismo mensaje si falla el correo o la contraseña,
    // así no se revela qué correos existen.
    @Transactional(readOnly = true)
    public UsuarioResponse verificarCredenciales(String email, String password) {
        UsuarioEntity usuario = usuarioRepository.findByEmail(normalizarEmail(email))
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .orElseThrow(() -> new CredencialesInvalidasException("Correo o contraseña incorrectos"));

        if (!usuario.isActivo()) {
            throw new CuentaInactivaException("Tu cuenta está inactiva. Contacta al administrador");
        }
        return UsuarioResponse.from(usuario);
    }

    private void crearPaciente(UsuarioEntity usuario, CrearUsuarioRequest request) {
        if (request.tipoDocumentoId() == null
                || estaVacio(request.documento())
                || request.fechaNacimiento() == null) {
            throw new DatosInvalidosException("Un paciente necesita tipo de documento, documento y fecha de nacimiento");
        }
        TipoDocumentoEntity tipoDocumento = tipoDocumentoRepository.findById(request.tipoDocumentoId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Tipo de documento no encontrado"));
        String documento = request.documento().trim();
        if (pacienteRepository.existsByTipoDocumentoIdAndDocumento(tipoDocumento.getId(), documento)) {
            throw new ConflictoException("Ya existe un paciente con ese documento");
        }
        PacienteEntity paciente = new PacienteEntity(
                usuario,
                tipoDocumento,
                documento,
                request.fechaNacimiento(),
                request.telefono());
        pacienteRepository.save(paciente);
    }

    private void crearMedico(UsuarioEntity usuario, CrearUsuarioRequest request) {
        if (estaVacio(request.registroMedico())) {
            throw new DatosInvalidosException("Un médico necesita registro médico");
        }
        String registroMedico = request.registroMedico().trim();
        if (medicoRepository.existsByRegistroMedico(registroMedico)) {
            throw new ConflictoException("Ya existe un médico con ese registro médico");
        }
        EspecialidadEntity especialidad = null; // la especialidad es opcional
        if (request.especialidadId() != null) {
            especialidad = especialidadRepository.findById(request.especialidadId())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Especialidad no encontrada"));
        }
        medicoRepository.save(new MedicoEntity(usuario, registroMedico, especialidad));
    }

    private void crearEmpleadoFarmacia(UsuarioEntity usuario, CrearUsuarioRequest request) {
        if (request.farmaciaId() == null) {
            throw new DatosInvalidosException("Un empleado de farmacia necesita una farmacia");
        }
        FarmaciaEntity farmacia = farmaciaRepository.findById(request.farmaciaId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Farmacia no encontrada"));
        empleadoFarmaciaRepository.save(new EmpleadoFarmaciaEntity(usuario, farmacia));
    }

    // El módulo auditoria escucha este evento y lo guarda en la misma transacción
    private void auditar(UUID actorId, String accion, UUID usuarioAfectado) {
        eventos.publishEvent(new AccionAuditada(actorId, accion, "usuarios", usuarioAfectado));
    }

    private UsuarioEntity buscar(UUID id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));
    }

    // "Ana@Correo.com " y "ana@correo.com" son el mismo correo
    private static String normalizarEmail(String email) {
        return email.trim().toLowerCase();
    }

    private static boolean estaVacio(String texto) {
        return texto == null || texto.isBlank();
    }
}
