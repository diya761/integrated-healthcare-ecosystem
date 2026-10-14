package com.healthcare.backend.prescription.dto;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class PrescriptionItemResponseDto {

    private UUID prescriptionId;
    
    private String medicineName;
    
    private String consumptionDosage;
     
    private String frequency;
    
    private String consumptionDuration;
    
    private String additionalDetails;

    public PrescriptionItemResponseDto(UUID prescriptionId, String medicineName, String consumptionDosage, 
                                       String frequency, String consumptionDuration, String additionalDetails) {
        this.prescriptionId = prescriptionId;
        this.medicineName = medicineName;
        this.consumptionDosage = consumptionDosage;
        this.frequency = frequency;
        this.consumptionDuration = consumptionDuration;
        this.additionalDetails = additionalDetails;
    }
}
