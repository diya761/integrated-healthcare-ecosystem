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

    private UUID pharmacyId;

    private String pharmacyName;

    private UUID hospitalId;

    private String hospitalName;

    private String licenceNumber;

    private String phoneNumber;

    private String email;

    private Address address;

    private boolean active;

    private String operatingHours;

    private Map<String, Object> additionalDetails =  new HashMap<>();

    public PharmacyResponseDto(UUID pharmacyId, String pharmacyName, UUID hospitalId, String hospitalName, String licenceNumber,
            String phoneNumber, String email, Address address, boolean active,
            String operatingHours, Map<String, Object> additionalDetails) {
        this.pharmacyId = pharmacyId;
        this.pharmacyName = pharmacyName;
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.licenceNumber = licenceNumber;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.address = address;
        this.active = active;
        this.operatingHours = operatingHours;
        this.additionalDetails = additionalDetails;
    }
}
