package com.healthcare.backend.laboratory.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateLabDto {

    @NotNull
    private UUID labId;

    @NotNull
    private String name;
}