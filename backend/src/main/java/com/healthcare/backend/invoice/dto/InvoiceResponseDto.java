package com.healthcare.backend.invoice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.invoice.enums.InvoiceStatus;

import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class InvoiceResponseDto {

    private UUID invoiceId;
    private String hospitalName;

    @Email 
    private String patientEmail;
    
    private UUID appointmentId;
    private List<InvoiceItemResponseDto> items;
    private LocalDateTime generatedAt;
    private Map<String, Object> additionalWalkInDetails;
    private BigDecimal invoiceTotal;
    private InvoiceStatus status;
}
