package com.healthcare.backend.pharmacyorder.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.pharmacyorder.enums.OrderStatusEnum;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor

public class PharmacyOrderResponseDto {

    private UUID orderId;

    private String hospitalName;

    private String pharmacyName;

    private String patientEmail;

    private UUID prescriptionId;

    private UUID createdByUserId;

    private BigDecimal totalAmount;

    private OrderStatusEnum status;

    private List<PharmacyOrderItemResponseDto> items = new ArrayList<>();

    private Map<String, Object> additionalWalkInDetails = new HashMap<>();

    private LocalDateTime createdAt;

    private LocalDateTime submittedAt;


    public PharmacyOrderResponseDto(UUID orderId, String hospitalName, String pharmacyName, String patientEmail,
            UUID prescriptionId, UUID createdByUserId, BigDecimal totalAmount, List<PharmacyOrderItemResponseDto> items,
            Map<String, Object> additionalWalkInDetails, LocalDateTime createdAt, LocalDateTime submittedAt, OrderStatusEnum status) {
        this.orderId = orderId;
        this.hospitalName = hospitalName;
        this.pharmacyName = pharmacyName;
        this.patientEmail = patientEmail;
        this.prescriptionId = prescriptionId;
        this.createdByUserId = createdByUserId;
        this.totalAmount = totalAmount;
        this.items = items;
        this.additionalWalkInDetails = additionalWalkInDetails;
        this.createdAt = createdAt;
        this.submittedAt = submittedAt;
        this.status = status;

    }
}
