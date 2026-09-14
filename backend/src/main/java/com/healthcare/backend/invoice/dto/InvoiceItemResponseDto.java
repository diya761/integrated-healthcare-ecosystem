package com.healthcare.backend.invoice.dto;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.invoice.enums.InvoiceType;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class InvoiceItemResponseDto {

    private UUID invoiceId;

    private  InvoiceType invoiceType;
    
    private Map<String, Object> invoiceDetails;

    private BigDecimal itemTotal;
}
