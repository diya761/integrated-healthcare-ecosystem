package com.healthcare.backend.pharmacyorder.dto;

import java.math.BigDecimal;
import java.util.UUID;

import com.healthcare.backend.pharmacyorder.enums.ItemStatusEnum;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class EditPharmacyOrderItemDto {

    @NotNull 
    private UUID orderItemId;
    
    @NotNull 
    private Long dispensedQuantity;

    @NotNull
    private BigDecimal unitPrice;

    private ItemStatusEnum itemStatus;    
}
