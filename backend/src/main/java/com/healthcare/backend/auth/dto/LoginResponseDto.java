package com.healthcare.backend.auth.dto;

import java.util.Map;
import java.util.Set;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponseDto {

    private UUID userId;
    private String userEmail;
    private String firstName;
    private String lastName;
    private Map<UUID, String> hospitalRoles;
    private Set<String> permissions;
}
