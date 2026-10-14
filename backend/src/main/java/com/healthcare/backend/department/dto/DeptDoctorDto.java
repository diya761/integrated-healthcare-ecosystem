package com.healthcare.backend.department.dto;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class DeptDoctorDto {

    private UUID identityId;

    private String name;

    private Integer age;

    private String email;

    private String phone;

    private BigDecimal consultationFee;

    private Map<String, Object> metadata;
}
