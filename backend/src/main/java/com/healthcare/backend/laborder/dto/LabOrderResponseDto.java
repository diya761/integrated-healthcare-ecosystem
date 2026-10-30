package com.healthcare.backend.laborder.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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

    private UUID appointmentId;

    private BigDecimal totalAmount;

    private String patientEmail;

    private Map<String, Object> additionalDetails = new HashMap<>();

    private List<LabOrderItemResponseDto> orderItems = new ArrayList<>();

    private LabOrderStatusEnum status;

    public LabOrderResponseDto(UUID labOrderId, String hospitalName, UUID appointmentId, BigDecimal totalAmount, String patientEmail,
            Map<String, Object> additionalDetails, List<LabOrderItemResponseDto> orderItems,
            LabOrderStatusEnum status) {
        this.labOrderId = labOrderId;
        this.hospitalName = hospitalName;
        this.appointmentId = appointmentId;
        this.totalAmount = totalAmount;
        this.patientEmail = patientEmail;
        this.additionalDetails = additionalDetails;
        this.orderItems = orderItems;
        this.status = status;
    }
}
