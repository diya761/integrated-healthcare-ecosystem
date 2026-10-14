package com.healthcare.backend.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class InventoryItemResponseDto {

    private UUID itemId;

    private String pharmacyName;

    private String medicineName;

    private long stockQuantity;

    private int restockIndicatorLevel;

    private String shelfLocation;

    private BigDecimal unitPrice;

    private LocalDate lastRetockedDate;

    public InventoryItemResponseDto(UUID itemId, String pharmacyName, String medicineName, long stockQuantity, 
                                    int restockIndicatorLevel, String shelfLocation, BigDecimal unitPrice, 
                                    LocalDate lastRetockedDate) {
        this.itemId = itemId;
        this.pharmacyName = pharmacyName;
        this.medicineName = medicineName;
        this.stockQuantity = stockQuantity;
        this.restockIndicatorLevel = restockIndicatorLevel;
        this.shelfLocation = shelfLocation;
        this.unitPrice = unitPrice;
        this.lastRetockedDate = lastRetockedDate;
    }
}
