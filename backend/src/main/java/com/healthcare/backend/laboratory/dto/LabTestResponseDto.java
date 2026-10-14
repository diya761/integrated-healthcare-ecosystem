package com.healthcare.backend.laboratory.dto;

import java.util.UUID;
import java.math.BigDecimal;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabTestResponseDto {

    private UUID labTestId;
    private String name;
    private String description;
    private BigDecimal price;

    public LabTestResponseDto(UUID labTestId, String name, String description, BigDecimal price) {
        this.labTestId = labTestId;
        this.name = name;
        this.description = description;
        this.price = price;
    }
}
