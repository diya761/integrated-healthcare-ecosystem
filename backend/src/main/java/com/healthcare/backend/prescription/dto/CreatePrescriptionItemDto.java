package com.healthcare.backend.prescription.dto;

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
public class CreatePrescriptionItemDto {

    @NotNull
    private UUID prescriptionId;
    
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
