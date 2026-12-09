package com.healthtrace.usuarios;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import com.healthtrace.TestcontainersConfiguration;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class UsuarioControllerTest {

    // shortcut: usuario simulado con @WithMockUser y csrf(); cambiar por un JWT real cuando exista el módulo auth
    static final String ADMIN = """
            {"nombre": "Admin Dos", "email": "admin2@correo.com", "password": "clave1234", "rol": "admin"}
            """;

    @Autowired
    MockMvc mockMvc;

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminCreaUsuarioYNoPuedeRepetirCorreo() throws Exception { // PR-06, PR-07
        crear(ADMIN)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.activo").value(true))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        crear(ADMIN)
                .andExpect(status().isConflict());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void datosInvalidosDan400() throws Exception { // PR-13
        crear("""
                {"nombre": "", "email": "no-es-correo", "password": "123", "rol": "admin"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").exists());

        crear("""
                {"nombre": "X", "email": "x@correo.com", "password": "clave1234", "rol": "doctor"}
                """)
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser(roles = "MEDICO")
    void medicoNoPuedeCrearUsuarios() throws Exception { // PR-35
        crear(ADMIN)
                .andExpect(status().isForbidden());
    }

    private ResultActions crear(String json) throws Exception {
        return mockMvc.perform(post("/api/v1/usuarios")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));
    }
}
