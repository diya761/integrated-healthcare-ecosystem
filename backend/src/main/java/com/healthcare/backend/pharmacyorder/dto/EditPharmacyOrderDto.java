package com.healthcare.backend.pharmacyorder.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import com.healthcare.backend.pharmacyorder.enums.OrderStatusEnum;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class EditPharmacyOrderDto {
    
    @NotNull
    private UUID orderId;

    private OrderStatusEnum status;

    private BigDecimal totalAmount = BigDecimal.valueOf(0.0);

    private List<EditPharmacyOrderItemDto> items = new ArrayList<>();

}
