package com.healthcare.backend.laboratory.dto;

import java.util.List;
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
public class CreateLabRequestDto {

    @NotNull 
    private String name;

    @NotNull
    private UUID hospitalId;

    private List<CreateLabTestDto> tests;
}
