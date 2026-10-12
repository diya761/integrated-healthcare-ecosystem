package com.healthcare.backend.hospital.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor 
public class HospitalJoinRequestViewDto {

    private UUID requestId;
    private String hospitalName;
    private String roleName;
    private String userEmail;
    private String userName;
    private String userPhone;
    private long age;
    private String deptName;
    private BigDecimal consultationFee;
    private String labName;
    private String pharmacyName;
    private HospitalJoinRequestStatus status;
    private Map<String, Object> metadata;
    private LocalDateTime createdAt;
}
