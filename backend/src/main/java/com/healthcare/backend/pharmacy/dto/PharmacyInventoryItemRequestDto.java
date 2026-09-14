package com.healthcare.backend.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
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
public class PharmacyInventoryItemRequestDto {
    
    @NotNull 
    private UUID medicineId;

    @NotNull 
    private long stockQuantity;

    private int restockIndicatorLevel;

    private String shelfLocation;

    @NotNull 
    private BigDecimal unitPrice;

    private LocalDate lastRestockedDate;
}
