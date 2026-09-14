package com.healthcare.backend.pharmacyorder.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor
public class PharmacyOrderResponseDto {

    private UUID orderId;

    private String hospitalName;

    private String pharmacyName;

    private String patientEmail;

    private UUID prescriptionId;
    
    private List<PharmacyOrderItemResponseDto> items;
    
    private Map<String, Object> additionalWalkInDetails;

    private LocalDateTime createdAt;
}
