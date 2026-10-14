package com.healthcare.backend.hospital.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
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
    private Map<String, Object> metadata = new HashMap<>();
    private LocalDateTime createdAt;

    public HospitalJoinRequestViewDto(UUID requestId, String hospitalName, String roleName, String userEmail,
            String userName, String userPhone, long age, String deptName,
            BigDecimal consultationFee, String labName, String pharmacyName,
            HospitalJoinRequestStatus status, Map<String, Object> metadata,
            LocalDateTime createdAt) {
        this.requestId = requestId;
        this.hospitalName = hospitalName;
        this.roleName = roleName;
        this.userEmail = userEmail;
        this.userName = userName;
        this.userPhone = userPhone;
        this.age = age;
        this.deptName = deptName;
        this.consultationFee = consultationFee;
        this.labName = labName;
        this.pharmacyName = pharmacyName;
        this.status = status;
        this.metadata = metadata;
        this.createdAt = createdAt;
    }
}
