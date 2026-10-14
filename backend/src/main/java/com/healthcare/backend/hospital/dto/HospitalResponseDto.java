package com.healthcare.backend.hospital.dto;

import java.util.UUID;

import com.healthcare.backend.common.entity.Address;
import com.healthcare.backend.hospital.enums.HospitalStatus;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class HospitalResponseDto {

    private UUID id;
    private String name;
    private String registrationNo;
    private String phone;
    private String hospitalEmail;
    private String adminEmail;
    private Address address;
    private HospitalStatus status;

    public HospitalResponseDto(UUID id, String name, String registrationNo, String phone,
            String hospitalEmail, String adminEmail, Address address, HospitalStatus status) {
        this.id = id;
        this.name = name;
        this.registrationNo = registrationNo;
        this.phone = phone;
        this.hospitalEmail = hospitalEmail;
        this.adminEmail = adminEmail;
        this.address = address;
        this.status = status;
    }
}
