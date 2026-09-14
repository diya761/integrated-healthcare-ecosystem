package com.healthcare.backend.pharmacyorder.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class CreatePharmacyOrderItemDto {

    private UUID prescriptionItemId;

    @NotNull 
    private UUID dispensedMedicineId; // PharmacyInventoryItemId

    @NotNull 
    private Long dispensedQuantity;

    @NotNull 
    private boolean hasPrescription;
}
