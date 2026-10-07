package com.healthcare.backend.hospital.dto;

import java.util.UUID;

import com.healthcare.backend.common.entity.Address;
import com.healthcare.backend.hospital.enums.HospitalStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class HospitalResponseDto {

    private UUID id;
    private String name;
    private String registrationNo;
    private String phone;
    private String hospitalEmail;
    private String adminEmail;
    private Address address;
    private HospitalStatus status;

}
