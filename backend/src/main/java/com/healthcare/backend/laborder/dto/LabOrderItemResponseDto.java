package com.healthcare.backend.laborder.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

import com.healthcare.backend.common.entity.Address;
import com.healthcare.backend.laborder.enums.LabOrderItemStatusEnum;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LabOrderItemResponseDto {

    private UUID itemId;

    private UUID labOrderId;

    private String labTestName;

    private BigDecimal price;

    private String labName;
    private String hospitalName;
    private String hospitalContact;
    private String hospitalEmail;
    private Address hospitalAddress;

    private String labStaffEmail;

    private LabOrderItemStatusEnum status;

    private String resultReportUrl;

    private LocalDate scheduledDate;

    private LocalTime scheduledTime;

    private String instructions;

}
