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

    private UUID labId;
    private UUID labTestId;
    private String name;
    private String description;
    private BigDecimal price;

    public LabTestResponseDto(UUID labId, UUID labTestId, String name, String description, BigDecimal price) {
        this.labId = labId;
        this.labTestId = labTestId;
        this.name = name;
        this.description = description;
        this.price = price;
    }
}
