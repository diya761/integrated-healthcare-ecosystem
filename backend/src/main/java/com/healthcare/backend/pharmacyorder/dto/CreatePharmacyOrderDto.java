package com.healthcare.backend.pharmacyorder.dto;

import java.util.List;
import java.util.Map;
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
public class CreatePharmacyOrderDto {

    @NotNull 
    private UUID pharmacyId;

    private UUID prescriptionId;

    private String patientEmail;
    
    private List<CreatePharmacyOrderItemDto> items;
    
    private Map<String, Object> additionalWalkInDetails;
}
