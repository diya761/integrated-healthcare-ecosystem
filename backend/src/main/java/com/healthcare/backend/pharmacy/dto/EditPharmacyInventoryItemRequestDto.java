package com.healthcare.backend.pharmacy.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class EditPharmacyInventoryItemRequestDto {

    @NotNull
    private UUID medicineId;

    private int restockIndicatorLevel;

    private String shelfLocation;

    @NotNull
    private BigDecimal unitPrice;

    @NotNull
    private long stockQuantity;

    private LocalDate lastRestockedDate;
}
