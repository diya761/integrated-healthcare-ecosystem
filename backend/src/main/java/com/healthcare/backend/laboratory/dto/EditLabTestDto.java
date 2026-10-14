package com.healthcare.backend.laboratory.dto;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class EditLabTestDto {

    @NotNull 
    private UUID labTestId;
    
    @NotNull 
    private String name;

    @NotNull 
    private String description;

    @NotNull 
    private BigDecimal price;
}
