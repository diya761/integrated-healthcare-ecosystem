package com.healthcare.backend.auth.controller;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.core.Authentication;

import com.healthcare.backend.auth.dto.LoginRequestDto;
import com.healthcare.backend.auth.dto.LoginResponseDto;
import com.healthcare.backend.auth.service.JwtService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(JwtService jwtService, AuthenticationManager authenticationManager) {
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @PostMapping("/login")
    public LoginResponseDto login(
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
            return new LoginResponseDto(token);
        }

        catch (Exception e) {
            e.printStackTrace();
            return new LoginResponseDto(null);
        }
    }

}
