package com.healthcare.backend.laboratory.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabStaffDto {

    private UUID identityId;

    private String name;

    private Integer age;

    private String role;

    private String email;

    private String phone;

    public LabStaffDto(UUID identityId, String name, Integer age, String role, String email, String phone) {
        this.identityId = identityId;
        this.name = name;
        this.age = age;
        this.role = role;
        this.email = email;
        this.phone = phone;
    }
}
