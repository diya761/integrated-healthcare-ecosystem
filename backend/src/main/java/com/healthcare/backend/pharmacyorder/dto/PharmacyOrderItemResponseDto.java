package com.healthcare.backend.pharmacyorder.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PharmacyOrderItemResponseDto {

    private UUID orderItemId;

    private UUID prescriptionItemId;

    private UUID pharmacyId;

    private String pharmacyName;

    private String pharmacyContact;

    private String pharmacyEmail;

    private String dispensedMedicineName; // PharmacyInventoryItemName

    private BigDecimal unitPrice;

    private Long dispensedQuantity;

    private Long requestedQuantity;

    private boolean hasPrescription;

    public PharmacyOrderItemResponseDto(UUID orderItemId, UUID prescriptionItemId, UUID pharmacyId,
            String pharmacyName, String pharmacyContact,
            String pharmacyEmail, String dispensedMedicineName, BigDecimal unitPrice,
            Long dispensedQuantity, Long requestedQuantity, boolean hasPrescription) {
        this.orderItemId = orderItemId;
        this.prescriptionItemId = prescriptionItemId;
        this.pharmacyId = pharmacyId;
        this.pharmacyName = pharmacyName;
        this.pharmacyContact = pharmacyContact;
        this.pharmacyEmail = pharmacyEmail;
        this.dispensedMedicineName = dispensedMedicineName;
        this.unitPrice = unitPrice;
        this.dispensedQuantity = dispensedQuantity;
        this.requestedQuantity = requestedQuantity;
        this.hasPrescription = hasPrescription;
    }
}
