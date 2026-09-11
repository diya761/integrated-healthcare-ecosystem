package com.healthcare.backend.hospital.dto;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Getter
@Setter
@NoArgsConstructor
public class HospitalJoinDto {

    private UUID hospitalId;

    @NotNull
    private UUID userId;

    @NotNull
    private String roleName;
    
    private String departmentName;

    private String labName;

    private String pharmacyName;
}
