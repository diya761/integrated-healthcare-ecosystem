package com.healthcare.backend.prescription.dto;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class CreatePrescriptionDto {

    @NotNull 
    private UUID appointmentId;

    private List<CreatePrescriptionItemDto> items = new ArrayList<>();
}
