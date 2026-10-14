package com.healthcare.backend.auth.dto;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LoginResponseDto {

    private UUID userId;
    private String userEmail;
    private String firstName;
    private String lastName;
    private Map<UUID, List<String>> hospitalRoles = new HashMap<>();
    private Set<String> permissions = new HashSet<>();

     public LoginResponseDto(UUID userId, String userEmail, String firstName, String lastName, Map<UUID, List<String>> hospitalRoles, Set<String> permissions) {
        this.userId = userId;
        this.userEmail = userEmail;
        this.firstName = firstName;
        this.lastName = lastName;
        this.hospitalRoles = hospitalRoles;
        this.permissions = permissions;
     }
}
