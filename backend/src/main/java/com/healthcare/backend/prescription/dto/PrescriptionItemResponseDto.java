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

    private UUID itemId;

    private UUID medicineId;
    
    private String medicineName;
    
    private String consumptionDosage;
     
    private String frequency;
    
    private String consumptionDuration;

    private Integer recommendedQuantity;
    
    private String additionalDetails;

    public PrescriptionItemResponseDto(UUID prescriptionId, UUID itemId, UUID medicineId, String medicineName, String consumptionDosage, 
                                       String frequency, String consumptionDuration, Integer recommendedQuantity, String additionalDetails) {
        this.prescriptionId = prescriptionId;
        this.itemId = itemId;
        this.medicineId = medicineId;
        this.medicineName = medicineName;
        this.consumptionDosage = consumptionDosage;
        this.frequency = frequency;
        this.consumptionDuration = consumptionDuration;
        this.recommendedQuantity = recommendedQuantity;
        this.additionalDetails = additionalDetails;
    }
}
