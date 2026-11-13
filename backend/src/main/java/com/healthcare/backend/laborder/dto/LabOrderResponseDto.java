package com.healthcare.backend.laborder.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.healthcare.backend.laborder.enums.LabOrderStatusEnum;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LabOrderResponseDto {

    private UUID labOrderId;

    private String hospitalName;

    private String labName;


    private UUID appointmentId;

    private BigDecimal totalAmount;

    private String patientEmail;

    private List<LabOrderItemResponseDto> orderItems = new ArrayList<>();

    private LabOrderStatusEnum status;

    private LocalDateTime createdAt;

    public LabOrderResponseDto(UUID labOrderId, String hospitalName, String labName, UUID appointmentId, BigDecimal totalAmount, String patientEmail,
            List<LabOrderItemResponseDto> orderItems,
            LabOrderStatusEnum status, LocalDateTime createdAt) {
        this.labOrderId = labOrderId;
        this.hospitalName = hospitalName;
        this.labName = labName;
        this.appointmentId = appointmentId;
        this.totalAmount = totalAmount;
        this.patientEmail = patientEmail;
        this.orderItems = orderItems;
        this.status = status;
        this.createdAt = createdAt;
    }
}
