package com.healthcare.backend.pharmacy.dto;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.common.entity.Address;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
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

    private Map<String, Object> additionalDetails =  new HashMap<>();

    public PharmacyResponseDto(UUID pharmactyId, String pharmacyName, String hospitalName, String licenceNumber,
            String phoneNumber, String email, Address address, boolean status,
            String operating_hours, Map<String, Object> additionalDetails) {
        this.pharmactyId = pharmactyId;
        this.pharmacyName = pharmacyName;
        this.hospitalName = hospitalName;
        this.licenceNumber = licenceNumber;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.address = address;
        this.status = status;
        this.operating_hours = operating_hours;
        this.additionalDetails = additionalDetails;
    }
}
