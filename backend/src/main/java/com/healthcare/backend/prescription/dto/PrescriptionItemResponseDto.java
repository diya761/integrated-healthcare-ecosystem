package com.healthcare.backend.prescription.dto;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class PrescriptionItemResponseDto {

    private UUID prescriptionId;
    
    private String medicineName;
    
    private String consumptionDosage;
     
    private String frequency;
    
    private String consumptionDuration;
    
    private String additionalDetails;

    
}
