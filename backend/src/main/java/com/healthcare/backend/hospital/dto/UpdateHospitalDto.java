package com.healthcare.backend.hospital.dto;

import com.healthcare.backend.common.entity.Address;
import com.healthcare.backend.hospital.enums.HospitalStatus;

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
public class UpdateHospitalDto {

    @NotBlank
    @Size(max = 10)
    private String phone;

    @NotNull
    private Address address;

    @NotNull
    private HospitalStatus status;
}
