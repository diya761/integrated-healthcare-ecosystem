package com.healthcare.backend.invoice.dto;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.invoice.enums.InvoiceType;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class CreateInvoiceItemDto {

    @NotNull 
    private UUID referenceId;

    @NotNull 
    private InvoiceType invoiceType;

    @NotNull 
    private Map<String, Object> invoiceDetails = new HashMap<>();

    private BigDecimal itemTotal;
}
