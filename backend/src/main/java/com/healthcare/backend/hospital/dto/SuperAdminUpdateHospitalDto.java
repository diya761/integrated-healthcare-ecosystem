package com.healthcare.backend.hospital.dto;

import java.util.UUID;

import com.healthcare.backend.hospital.enums.HospitalStatus;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SuperAdminUpdateHospitalDto {

    private UUID id;

    private String hospitalName;

    @Email
    private String hospitalEmail;

    @Email
    private String adminEmail;

    private HospitalStatus status;

}
