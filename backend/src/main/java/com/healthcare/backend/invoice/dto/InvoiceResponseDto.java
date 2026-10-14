package com.healthcare.backend.invoice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.invoice.enums.InvoiceStatus;

import jakarta.validation.constraints.Email;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class InvoiceResponseDto {

    private UUID invoiceId;
    private String hospitalName;

    @Email
    private String patientEmail;

    private UUID appointmentId;
    private List<InvoiceItemResponseDto> items = new ArrayList<>();
    private LocalDateTime generatedAt;
    private Map<String, Object> additionalWalkInDetails =  new HashMap<>();
    private BigDecimal invoiceTotal;
    private InvoiceStatus status;

    public InvoiceResponseDto(UUID invoiceId, String hospitalName, String patientEmail, UUID appointmentId,
            List<InvoiceItemResponseDto> items, LocalDateTime generatedAt, Map<String, Object> additionalWalkInDetails,
            BigDecimal invoiceTotal, InvoiceStatus status) {
        this.invoiceId = invoiceId;
        this.hospitalName = hospitalName;
        this.patientEmail = patientEmail;
        this.appointmentId = appointmentId;
        this.items = items;
        this.generatedAt = generatedAt;
        this.additionalWalkInDetails = additionalWalkInDetails;
        this.invoiceTotal = invoiceTotal;
        this.status = status;
    }
}
