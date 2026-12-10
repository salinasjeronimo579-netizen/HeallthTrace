package com.healthtrace.usuarios;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.TestcontainersConfiguration;
import com.healthtrace.usuarios.dto.request.CrearUsuarioRequest;
import com.healthtrace.usuarios.entity.RolUsuario;
import com.healthtrace.usuarios.service.UsuarioService;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class UsuarioControllerTest {

    static final String NUEVO_ADMIN = """
            {"nombre": "Admin Dos", "email": "admin2@correo.com", "password": "clave1234", "rol": "admin"}
            """;

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UsuarioService usuarioService;

    UUID adminId;

    @BeforeEach
    void crearAdmin() {
        adminId = usuarioService.crear(new CrearUsuarioRequest(
                "Admin",
                "admin@correo.com",
                "clave1234",
                RolUsuario.admin,
                null, null, null, null, null, null, null), null).id();
    }

    @Test
    void adminCreaUsuarioYNoPuedeRepetirCorreo() throws Exception { // PR-06, PR-07
        crear(NUEVO_ADMIN, comoUsuario(adminId, "ADMIN"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.activo").value(true))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        crear(NUEVO_ADMIN, comoUsuario(adminId, "ADMIN"))
                .andExpect(status().isConflict());
    }

    @Test
    void datosInvalidosDan400() throws Exception { // PR-13
        crear("""
                {"nombre": "", "email": "no-es-correo", "password": "123", "rol": "admin"}
                """, comoUsuario(adminId, "ADMIN"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").exists());

        crear("""
                {"nombre": "X", "email": "x@correo.com", "password": "clave1234", "rol": "doctor"}
                """, comoUsuario(adminId, "ADMIN"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void medicoNoPuedeCrearUsuarios() throws Exception { // PR-35
        crear(NUEVO_ADMIN, comoUsuario(adminId, "MEDICO"))
                .andExpect(status().isForbidden());
    }

    // Simula un JWT válido con el id (sub) y el rol dados, sin pasar por el login
    static RequestPostProcessor comoUsuario(UUID id, String rol) {
        return jwt()
                .jwt(token -> token.subject(id.toString()))
                .authorities(new SimpleGrantedAuthority("ROLE_" + rol));
    }

    private ResultActions crear(String json, RequestPostProcessor usuario) throws Exception {
        return mockMvc.perform(post("/api/v1/usuarios")
                .with(usuario)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }
}
