package com.healthtrace.auth.service;

import java.time.Duration;
import java.time.Instant;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import com.healthtrace.auth.dto.request.LoginRequest;
import com.healthtrace.auth.dto.response.LoginResponse;
import com.healthtrace.usuarios.dto.response.UsuarioResponse;
import com.healthtrace.usuarios.service.UsuarioService;

@Service
public class AuthService {

    private final UsuarioService usuarioService;
    private final JwtEncoder jwtEncoder;
    private final Duration expiracion;

    public AuthService(
            UsuarioService usuarioService,
            JwtEncoder jwtEncoder,
            @Value("${jwt.expiracion}") Duration expiracion) {
        this.usuarioService = usuarioService;
        this.jwtEncoder = jwtEncoder;
        this.expiracion = expiracion;
    }

    // CU-01: si las credenciales son correctas y la cuenta está activa, entrega un JWT
    public LoginResponse login(LoginRequest request) {
        UsuarioResponse usuario = usuarioService.verificarCredenciales(request.email(), request.password());

        Instant ahora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(usuario.id().toString())
                .claim("rol", usuario.rol().name())
                .issuedAt(ahora)
                .expiresAt(ahora.plus(expiracion))
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
        return new LoginResponse(token, usuario);
    }
}
