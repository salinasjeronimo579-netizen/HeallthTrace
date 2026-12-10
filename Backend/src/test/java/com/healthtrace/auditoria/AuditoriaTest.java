package com.healthtrace.auditoria;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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
class AuditoriaTest {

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
    void registraAccionesDelAdminYDelLogin() throws Exception { // PR-10
        mockMvc.perform(post("/api/v1/usuarios")
                        .with(como("ADMIN"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombre": "Otro", "email": "otro@correo.com", "password": "clave1234", "rol": "admin"}
                                """))
                .andExpect(status().isCreated());
        login("admin@correo.com", "clave1234");
        login("admin@correo.com", "mala");

        // Se filtra por el admin de esta prueba para no contar registros de otras pruebas
        mockMvc.perform(get("/api/v1/auditoria")
                        .param("accion", "CREAR_USUARIO")
                        .param("usuarioId", adminId.toString())
                        .with(como("ADMIN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1)); // creó a "Otro"

        mockMvc.perform(get("/api/v1/auditoria")
                        .param("accion", "LOGIN")
                        .param("usuarioId", adminId.toString())
                        .with(como("ADMIN")))
                .andExpect(jsonPath("$.length()").value(1));

        mockMvc.perform(get("/api/v1/auditoria").param("accion", "LOGIN_FALLIDO").with(como("ADMIN")))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].usuarioId").doesNotExist());
    }

    @Test
    void soloElAdminVeLaAuditoria() throws Exception { // RN-02
        mockMvc.perform(get("/api/v1/auditoria").with(como("MEDICO")))
                .andExpect(status().isForbidden());
    }

    private RequestPostProcessor como(String rol) {
        return jwt()
                .jwt(token -> token.subject(adminId.toString()))
                .authorities(new SimpleGrantedAuthority("ROLE_" + rol));
    }

    private void login(String email, String password) throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"" + email + "\", \"password\": \"" + password + "\"}"));
    }
}
