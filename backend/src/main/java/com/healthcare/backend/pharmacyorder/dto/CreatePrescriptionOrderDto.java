package com.healthcare.backend.pharmacyorder.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class CreatePrescriptionOrderDto {
    
    @NotNull
    private UUID patientId;

    private UUID prescriptionId;

    private List<CreatePharmacyOrderItemDto> items = new ArrayList<>();

}
