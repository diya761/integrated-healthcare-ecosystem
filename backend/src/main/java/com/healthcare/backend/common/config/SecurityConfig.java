package com.healthcare.backend.common.config;

import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import jakarta.servlet.http.Cookie;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;

import com.healthcare.backend.user.service.CustomUserDetailsService;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        @Bean
        public DaoAuthenticationProvider authenticationProvider(
                        CustomUserDetailsService userDetailsService,
                        PasswordEncoder passwordEncoder) {
                DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
                provider.setPasswordEncoder(passwordEncoder);
                return provider;
        }

        @Bean
        public AuthenticationManager authenticationManager(
                        HttpSecurity http) {
                return http.getSharedObject(AuthenticationManagerBuilder.class)
                                .build();
        }

        @Bean
        public BearerTokenResolver bearerTokenResolver() {
                return request -> {

                        String uri = request.getRequestURI();

                        // avoid reading jwt for public endpoints
                        if ("/auth/login".equals(uri) ||
                                        "/auth/logout".equals(uri) ||
                                        "/user/register".equals(uri) ||
                                        "/hospital/add/request".equals(uri) ||
                                        "/user/exists".equals(uri)        
                        ) {

                                return null;
                        }

                        // try to read the token from cookies for browser
                        if (request.getCookies() != null) {
                                for (Cookie cookie : request.getCookies()) {
                                        if ("accessToken".equals(cookie.getName())) {
                                                return cookie.getValue();
                                        }
                                }
                        }

                        // fallback to default behavior (Authorization: Bearer <token>) so Postman works
                        String authHeader = request.getHeader("Authorization");
                        if (authHeader != null && authHeader.startsWith("Bearer ")) {
                                return authHeader.substring(7);
                        }

                        return null;
                };
        }

        @Bean
        public SecurityFilterChain securityFilterChain(
                        HttpSecurity httpSecurity,
                        JwtAuthenticationConverter jwtAuthenticationConverter,
                        DaoAuthenticationProvider authenticationProvider,
                        BearerTokenResolver bearerTokenResolver) {

                httpSecurity
                                .cors(Customizer.withDefaults())
                                .csrf(csrf -> csrf.disable())
                                .authenticationProvider(authenticationProvider)
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers(
                                                                "/user/register",
                                                                "/auth/login",
                                                                "/auth/logout",
                                                                "/hospital/add/request",
                                                                "/user/exists"
                                                        )
                                                .permitAll()
                                                .anyRequest().authenticated())
                                .sessionManagement(session -> session.sessionCreationPolicy(
                                                SessionCreationPolicy.STATELESS))
                                .oauth2ResourceServer(oauth2 -> oauth2
                                                .bearerTokenResolver(bearerTokenResolver)
                                                .authenticationEntryPoint( // when jwt validation fails
                                                                (request, response, authException) -> {
                                                                        ResponseCookie expiredCookie = ResponseCookie
                                                                                        .from(
                                                                                                        "accessToken",
                                                                                                        "")
                                                                                        .httpOnly(true)
                                                                                        .secure(false)
                                                                                        .sameSite("Lax")
                                                                                        .path("/")
                                                                                        .maxAge(0)
                                                                                        .build();

                                                                        response.addHeader(HttpHeaders.SET_COOKIE,
                                                                                        expiredCookie.toString());

                                                                        response.setStatus(
                                                                                        HttpStatus.UNAUTHORIZED
                                                                                                        .value());
                                                                })
                                                .jwt(jwt -> jwt.jwtAuthenticationConverter(
                                                                jwtAuthenticationConverter)));
                return httpSecurity.build();
        }

        @Bean
        public JwtAuthenticationConverter jwtAuthenticationConverter() {
                JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
                authoritiesConverter.setAuthoritiesClaimName(
                                "authorities");

                authoritiesConverter.setAuthorityPrefix("");

                JwtAuthenticationConverter authenticationConverter = new JwtAuthenticationConverter();
                authenticationConverter
                                .setJwtGrantedAuthoritiesConverter(
                                                authoritiesConverter);
                return authenticationConverter;
        }

        @Bean
        public SecretKey jwtSecretKey(
                        @Value("${jwt.secret}") String secret) {
                byte[] decodedKey = Base64.getDecoder().decode(secret);
                return new SecretKeySpec(
                                decodedKey,
                                "HmacSHA256");
        }

        @Bean
        public JwtEncoder jwtEncoder(
                        SecretKey secretKey) {
                return NimbusJwtEncoder
                                .withSecretKey(secretKey)
                                .algorithm(MacAlgorithm.HS256)
                                .build();
        }

        @Bean
        public JwtDecoder jwtDecoder(
                        SecretKey secretKey,
                        @Value("${jwt.issuer}") String issuer) {
                NimbusJwtDecoder decoder = NimbusJwtDecoder
                                .withSecretKey(secretKey)
                                .macAlgorithm(MacAlgorithm.HS256)
                                .build();
                decoder.setJwtValidator(
                                JwtValidators.createDefaultWithIssuer(issuer));
                return decoder;
        }
}
