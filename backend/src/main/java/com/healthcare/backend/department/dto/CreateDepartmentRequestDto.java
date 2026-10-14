package com.healthcare.backend.department.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class CreateDepartmentRequestDto {

    @NotNull 
    private String name;

    @NotNull
    private UUID hospitalId;
}
