package com.healthcare.backend.invoice.dto;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.invoice.enums.InvoiceItemStatus;
import com.healthcare.backend.invoice.enums.InvoiceType;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class InvoiceItemResponseDto {

    private UUID invoiceId;

    private  InvoiceType invoiceType;
    
    private Map<String, Object> invoiceDetails = new HashMap<>();

    private BigDecimal itemTotal;

    private InvoiceItemStatus status;

     public InvoiceItemResponseDto(UUID invoiceId, InvoiceType invoiceType, Map<String, Object> invoiceDetails, BigDecimal itemTotal, InvoiceItemStatus status) {
        this.invoiceId = invoiceId;
        this.invoiceType = invoiceType;
        this.invoiceDetails = invoiceDetails;
        this.itemTotal = itemTotal;
        this.status = status;
    }
}
