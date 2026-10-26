package com.healthcare.backend.pharmacyorder.dto;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreatePharmacyOrderItemDto {

    @NotNull
    private UUID pharmacyId; // pharmacy from which medcine is ordered

    private UUID prescriptionItemId;

    @NotNull
    private UUID dispensedMedicineId; // PharmacyInventoryItemId

    private Long dispensedQuantity;

    @NotNull
    private Long requestedQuantity;

    @NotNull
    private BigDecimal unitPrice;

    @NotNull
    private boolean hasPrescription;
}
