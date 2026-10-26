package com.healthcare.backend.laboratory.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabTestRequestDetailsDto {
    private UUID requestId;
    private UUID labOrderId;
    private UUID labId;
    private UUID labTestId;
    private String testName;
    private String testDescription;
    private BigDecimal testPrice;
    private String conductedBy;
    private String requestedStaffEmail;
    private String resultReportUrl;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public LabTestRequestDetailsDto(UUID requestId, UUID labOrderId, UUID labId, UUID labTestId, 
                                   String testName, String testDescription, BigDecimal testPrice, 
                                   String conductedBy, String requestedStaffEmail, String resultReportUrl, 
                                   LocalDateTime createdAt, LocalDateTime updatedAt) {
        this.requestId = requestId;
        this.labOrderId = labOrderId;
        this.labId = labId;
        this.labTestId = labTestId;
        this.testName = testName;
        this.testDescription = testDescription;
        this.testPrice = testPrice;
        this.conductedBy = conductedBy;
        this.requestedStaffEmail = requestedStaffEmail;
        this.resultReportUrl = resultReportUrl;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }
}

