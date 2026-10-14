package com.healthcare.backend.prescription.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class EditPrescriptionItemDto {

    @NotNull 
    private UUID medicineId;
    
    @NotNull 
    private String consumptionDosage;
    
    @NotNull 
    private String frequency;
    
    @NotNull 
    private String consumptionDuration;
    
    private String additionalDetails;
}
