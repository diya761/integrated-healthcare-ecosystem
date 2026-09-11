package com.healthcare.backend.pharmacy.dto;

import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.common.entity.Address;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class PharmacyResponseDto {

    private UUID pharmactyId;

    private String pharmacyName;

    private String hospitalName;

    private String licenceNumber;

    private String phoneNumber;

    private String email;

    private Address address;

    private boolean status;

    private String operating_hours;

    private Map<String, Object> additionalDetails;
}
