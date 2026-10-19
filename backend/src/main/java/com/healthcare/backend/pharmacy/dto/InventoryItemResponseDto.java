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

    private UUID medicineId;

    private String medicineName;

    private long stockQuantity;

    private int restockIndicatorLevel;

    private String shelfLocation;

    private BigDecimal unitPrice;

    private LocalDate lastRestockedDate;

    public InventoryItemResponseDto(UUID itemId, String pharmacyName, UUID medicineId, String medicineName, long stockQuantity, 
                                    int restockIndicatorLevel, String shelfLocation, BigDecimal unitPrice, 
                                    LocalDate lastRestockedDate) {
        this.itemId = itemId;
        this.pharmacyName = pharmacyName;
        this.medicineId = medicineId;
        this.medicineName = medicineName;
        this.stockQuantity = stockQuantity;
        this.restockIndicatorLevel = restockIndicatorLevel;
        this.shelfLocation = shelfLocation;
        this.unitPrice = unitPrice;
        this.lastRestockedDate = lastRestockedDate;
    }
}
