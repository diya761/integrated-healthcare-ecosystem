package com.healthcare.backend.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class InventoryItemResponseDto {

    private UUID itemId;

    private String pharmacyName;

    private String medicineName;

    private long stockQuantity;

    private int restockIndicatorLevel;

    private String shelfLocation;

    private BigDecimal unitPrice;

    private LocalDate lastRetockedDate;
}
