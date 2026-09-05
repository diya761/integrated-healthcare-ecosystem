package com.healthcare.backend.hospital.dto;

import com.healthcare.backend.hospital.enums.HospitalStatus;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SuperAdminUpdateHospitalDto {

    @NotBlank
    private String name;

    @Email
    @NotNull
    private String email;

    @NotNull
    private HospitalStatus status;

}
