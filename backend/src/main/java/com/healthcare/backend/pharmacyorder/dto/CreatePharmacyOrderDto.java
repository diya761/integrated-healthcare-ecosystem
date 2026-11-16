package com.healthcare.backend.pharmacyorder.dto;

import java.math.BigDecimal;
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
public class CreatePharmacyOrderDto {

    @NotNull
    private UUID pharmacyId;

    private UUID prescriptionId;

    private String patientEmail;

    @NotNull
    private UUID createdByUserId;

    private List<CreatePharmacyOrderItemDto> items = new ArrayList<>();

    private BigDecimal total;
}

