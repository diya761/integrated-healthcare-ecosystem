package com.healthcare.backend.laboratory.dto;

import java.util.UUID;
import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class LabTestResponseDto {

    private UUID labTestId;
    private String name;
    private String description;
    private BigDecimal price;
}

