package com.healthtrace.auth;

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
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import com.jayway.jsonpath.JsonPath;
import com.healthtrace.TestcontainersConfiguration;
import com.healthtrace.usuarios.dto.request.CrearUsuarioRequest;
import com.healthtrace.usuarios.entity.RolUsuario;
import com.healthtrace.usuarios.service.UsuarioService;

@SpringBootTest
@ActiveProfiles("test")
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class AuthControllerTest {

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
    void loginCorrectoDaTokenQueAbreRutasProtegidas() throws Exception { // PR-01
        String json = login("admin@correo.com", "clave1234")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.usuario.rol").value("admin"))
                .andReturn().getResponse().getContentAsString();
        String token = JsonPath.read(json, "$.token");

        mockMvc.perform(get("/api/v1/usuarios").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void contrasenaIncorrectaDa401() throws Exception { // PR-02
        login("admin@correo.com", "otra-clave")
                .andExpect(status().isUnauthorized());
    }

    @Test
    void cuentaDesactivadaNoPuedeEntrar() throws Exception { // PR-03
        usuarioService.cambiarEstado(adminId, false, null);

        login("admin@correo.com", "clave1234")
                .andExpect(status().isForbidden());
    }

    @Test
    void sinTokenOTokenFalsoDa401() throws Exception { // PR-04
        mockMvc.perform(get("/api/v1/usuarios"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/usuarios").header("Authorization", "Bearer token-falso"))
                .andExpect(status().isUnauthorized());
    }

    private ResultActions login(String email, String password) throws Exception {
        return mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\": \"" + email + "\", \"password\": \"" + password + "\"}"));
    }
}
