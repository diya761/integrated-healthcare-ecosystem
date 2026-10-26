package com.healthcare.backend.prescription.dto;

import java.math.BigDecimal;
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
public class PharmacyMedicineDetails {
    private UUID prescriptionItemId;
    private UUID inventoryItemId;
    private String stockStatus;
    private BigDecimal unitPrice;
    private UUID pharmacyId;
    private String pharmacyName;
    private String medicineName;
    private UUID hospitalId;
    private String hospitalName;
    private String licenceNumber;
    private String phoneNumber;
    private String email;
    private Address address;
    private boolean active;
    private String operatingHours;
    private Map<String, Object> additionalDetails = new HashMap<>();

    public PharmacyMedicineDetails(UUID prescriptionItemId, UUID inventoryItemId, String stockStatus, BigDecimal unitPrice, 
                                  UUID pharmacyId, String pharmacyName, String medicineName, UUID hospitalId, 
                                  String hospitalName, String licenceNumber, String phoneNumber, 
                                  String email, Address address, boolean active, 
                                  String operatingHours, Map<String, Object> additionalDetails) {
        this.prescriptionItemId = prescriptionItemId;
        this.inventoryItemId = inventoryItemId;
        this.stockStatus = stockStatus;
        this.unitPrice = unitPrice;
        this.pharmacyId = pharmacyId;
        this.pharmacyName = pharmacyName;
        this.medicineName = medicineName;
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.licenceNumber = licenceNumber;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.address = address;
        this.active = active;
        this.operatingHours = operatingHours;
        this.additionalDetails = additionalDetails != null ? additionalDetails : new HashMap<>();
    }
}
