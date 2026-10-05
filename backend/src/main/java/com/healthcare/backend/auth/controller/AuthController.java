package com.healthcare.backend.auth.controller;

import com.healthcare.backend.auth.service.AuthService;
import java.time.Duration;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

import com.healthcare.backend.auth.dto.LoginRequestDto;
import com.healthcare.backend.auth.dto.LoginResponseDto;
import com.healthcare.backend.auth.service.JwtService;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(JwtService jwtService, AuthenticationManager authenticationManager, AuthService authService) {
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<Boolean> login(
            @RequestBody LoginRequestDto loginRequestDto) {

        // Create authenticatin request object
        Authentication authenticationRequest = UsernamePasswordAuthenticationToken.unauthenticated(
                loginRequestDto.getEmail(),
                loginRequestDto.getPassword());

        try {
            // authenticate authentication object
            Authentication authentication = authenticationManager.authenticate(authenticationRequest);

            // generate jwt token
            String token = jwtService.generateToken(authentication);

            // Build Secure HTTP-Only Cookie
            ResponseCookie cookie = ResponseCookie.from(
                    "accessToken",
                    token)
                    .httpOnly(true)
                    .secure(false) // only for localhost
                    .sameSite("Lax")
                    .path("/")
                    .maxAge(Duration.ofSeconds(3600))
                    .build();

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, cookie.toString())
                    .body(true);
        }

        catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(false);
        }

        catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/get-me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<LoginResponseDto> getUserDetails() {

        LoginResponseDto response = authService.getUserDetails();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Boolean> Logout() {

        ResponseCookie cookie = ResponseCookie.from(
                "accessToken",
                "")
                .httpOnly(true)
                .secure(false)
                .sameSite("Lax")
                .path("/")
                .maxAge(0)
                .build();

        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }

}
