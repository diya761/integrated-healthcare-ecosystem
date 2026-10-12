package com.healthcare.backend.hospital.dto;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Getter
@Setter
@NoArgsConstructor
public class HospitalJoinDto {

    private UUID userId;
    
    private UUID hospitalId;

    @NotNull
    private String roleName;
    
    private String departmentName;
    private BigDecimal consulationFee;

    private String labName;

    private String pharmacyName;

    private Map<String, Object> metadata;
}
