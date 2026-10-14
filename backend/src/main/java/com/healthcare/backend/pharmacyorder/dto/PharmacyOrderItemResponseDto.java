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

    private String dispensedMedicineName; // PharmacyInventoryItemName

    private BigDecimal unitPrice;

    private Long dispensedQuantity;

    private boolean hasPrescription;

    public PharmacyOrderItemResponseDto(UUID orderItemId, UUID prescriptionItemId, String dispensedMedicineName,
            BigDecimal unitPrice, Long dispensedQuantity, boolean hasPrescription) {
        this.orderItemId = orderItemId;
        this.prescriptionItemId = prescriptionItemId;
        this.dispensedMedicineName = dispensedMedicineName;
        this.unitPrice = unitPrice;
        this.dispensedQuantity = dispensedQuantity;
        this.hasPrescription = hasPrescription;
    }
}
