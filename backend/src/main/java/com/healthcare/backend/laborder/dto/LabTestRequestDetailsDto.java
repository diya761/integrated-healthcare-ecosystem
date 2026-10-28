package com.healthcare.backend.laborder.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

import com.healthcare.backend.laborder.enums.LabOrderItemStatusEnum;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabTestRequestDetailsDto {
    private UUID itemId;
    private UUID labOrderId;
    private UUID labId;
    private UUID labTestId;
    private String testName;
    private BigDecimal testPrice;
    private String conductedBy;
    private String requestedStaffEmail;
    private String resultReportUrl;
    private LocalDateTime requestedAt;
    private String requestedByName;
    private Integer requestedByAge;
    private String requestedByEmail;
    private LocalDate scheduledDate;
    private LocalTime scheduledTime;
    private String labInstructions;
    private LabOrderItemStatusEnum status;

    public LabTestRequestDetailsDto(
            UUID itemId,
            UUID labOrderId,
            UUID labId,
            UUID labTestId,
            String testName,
            BigDecimal testPrice,
            String conductedBy,
            String requestedStaffEmail,
            String resultReportUrl,
            LocalDateTime requestedAt,
            String requestedByName,
            Integer requestedByAge,
            String requestedByEmail,
            LocalDate scheduledDate,
            LocalTime scheduledTime,
            String labInstructions,
            LabOrderItemStatusEnum status) {
        this.itemId = itemId;
        this.labOrderId = labOrderId;
        this.labId = labId;
        this.labTestId = labTestId;
        this.testName = testName;
        this.testPrice = testPrice;
        this.conductedBy = conductedBy;
        this.requestedStaffEmail = requestedStaffEmail;
        this.resultReportUrl = resultReportUrl;
        this.requestedAt = requestedAt;
        this.requestedByName = requestedByName;
        this.requestedByAge = requestedByAge;
        this.requestedByEmail = requestedByEmail;
        this.scheduledDate = scheduledDate;
        this.scheduledTime = scheduledTime;
        this.labInstructions = labInstructions;
        this.status = status;
    }

}
