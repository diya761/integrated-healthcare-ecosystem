package com.healthcare.backend.pharmacyorder.dto;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreatePharmacyOrderDto {

    @NotNull
    private UUID pharmacyId;

    private UUID prescriptionId;

    private String patientEmail;

    @NotNull
    private UUID createdByUserId;

    private List<CreatePharmacyOrderItemDto> items = new ArrayList<>();

    private Map<String, Object> additionalWalkInDetails = new HashMap<>();
}
