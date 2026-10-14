package com.healthcare.backend.laboratory.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor  
public class CreateLabRequestDto {

    @NotNull 
    private String name;

    @NotNull
    private UUID hospitalId;
}
