package com.healthcare.backend.hospital.dto;

import com.healthcare.backend.auth.dto.RegisterRequestDto;
import com.healthcare.backend.common.entity.Address;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateHospitalDto {

    @NotBlank
    private String hospitalName;

    @NotBlank
    private String registrationNo;

    @NotBlank
    @Size(max = 15)
    private String hospitalPhone;

    @Email
    @NotNull
    private String hospitalEmail;

    @NotNull
    private Address address;

    private String adminEmail;

    private RegisterRequestDto userDetails;
}
