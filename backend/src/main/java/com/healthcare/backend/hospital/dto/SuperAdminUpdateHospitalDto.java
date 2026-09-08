package com.healthcare.backend.hospital.dto;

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

    private String name;

    @Email
    private String email;

    private HospitalStatus status;

}
