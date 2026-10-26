package com.healthcare.backend.medicine.dto;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class MedicineOption {
    
    private UUID inventoryItemId;
    private String stockStatus;
    private BigDecimal unitPrice;

    public MedicineOption(UUID inventoryItemId, String stockStatus, BigDecimal unitPrice){
        this.inventoryItemId = inventoryItemId;
        this.stockStatus = stockStatus;
        this.unitPrice = unitPrice;
    }
}
