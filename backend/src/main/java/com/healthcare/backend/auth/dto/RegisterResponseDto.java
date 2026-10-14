package com.healthcare.backend.auth.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class RegisterResponseDto {

    private UUID userId;
    private String email;
    private String message;

    public RegisterResponseDto(UUID userId, String email, String message) {
        this.userId = userId;
        this.email = email;
        this.message = message;
    }
}
