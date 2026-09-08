package com.healthcare.backend.hospital.dto;

import com.healthcare.backend.common.entity.Address;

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

    @Size(max = 10)
    private String phone;

    private Address address;
}
