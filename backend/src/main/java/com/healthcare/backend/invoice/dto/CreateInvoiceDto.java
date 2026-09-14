package com.healthcare.backend.invoice.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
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
public class CreateInvoiceDto {

    @NotNull 
    private UUID hospitalId;

    private UUID patientId;

    private UUID appointmentId;

    private List<CreateInvoiceItemDto> items;

    private Map<String, Object> additionalWalkInDetails;

    private BigDecimal invoiceTotal;
}
