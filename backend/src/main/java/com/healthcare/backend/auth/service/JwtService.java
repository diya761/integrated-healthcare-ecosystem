package com.healthcare.backend.auth.service;

import java.time.Instant;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
    private JwtEncoder jwtEncoder;
    @Value("${jwt.issuer}")
    private String issuer;
    @Value("${jwt.expiry}")
    private Long expiry;

    public JwtService(JwtEncoder jwtEncoder) {
        this.jwtEncoder = jwtEncoder;
    }

    public String generateToken(Authentication authentication) {
        Instant now = Instant.now(); // now time
        
        List<String> authorities = authentication.getAuthorities()
                .stream()
                .filter(auth -> auth != null)
                .map(auth -> auth.getAuthority())
                .toList();
        
        
                JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .issuedAt(now)
                .expiresAt(
                        now.plusSeconds(expiry))
                .subject(
                        authentication.getName())
                .claim(
                        "authorities",
                        authorities)
                .build();


        Jwt jwt = jwtEncoder.encode(
                JwtEncoderParameters.from(claims));
                
        return jwt.getTokenValue();
    }
}
