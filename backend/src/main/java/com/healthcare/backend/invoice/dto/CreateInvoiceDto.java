package com.healthcare.backend.invoice.dto;

import java.math.BigDecimal;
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
public class CreateInvoiceDto {

  @NotNull
  private UUID hospitalId;

  private UUID patientId;

  private UUID appointmentId;

  private List<CreateInvoiceItemDto> items = new ArrayList<>();

  private Map<String, Object> additionalWalkInDetails = new HashMap<>();

  private BigDecimal invoiceTotal = BigDecimal.ZERO;

  public CreateInvoiceDto(UUID hospitalId, UUID patientId, UUID appointmentId, List<CreateInvoiceItemDto> items,
      Map<String, Object> additionalWalkInDetails, BigDecimal invoiceTotal) {
    this.hospitalId = hospitalId;
    this.patientId = patientId;
    this.appointmentId = appointmentId;
    this.items = items;
    this.additionalWalkInDetails = additionalWalkInDetails;
    this.invoiceTotal = invoiceTotal;
  }
}
