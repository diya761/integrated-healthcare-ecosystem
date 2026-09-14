package com.healthcare.backend.laboratory.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class CreateLabTestDto {

    @NotNull 
    private String name;

    @NotNull 
    private String desription;

    @NotNull 
    private BigDecimal price;
}
