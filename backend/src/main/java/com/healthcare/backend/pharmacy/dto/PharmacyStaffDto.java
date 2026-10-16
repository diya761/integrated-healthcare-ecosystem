package com.healthcare.backend.pharmacy.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PharmacyStaffDto {

    private UUID identityId;

    private String name;

    private Integer age;

    private String role;

    private String email;

    private String phone;

    private String qualification;

    private int yoe;

    public PharmacyStaffDto(UUID identityId, String name, 
        Integer age, String role, 
        String email, String phone,
        String qualification, int yoe
    ) {
        this.identityId = identityId;
        this.name = name;
        this.age = age;
        this.role = role;
        this.email = email;
        this.phone = phone;
        this.qualification = qualification;
        this.yoe = yoe;
    }
}
