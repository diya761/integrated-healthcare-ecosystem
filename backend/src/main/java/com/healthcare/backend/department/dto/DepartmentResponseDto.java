package com.healthcare.backend.department.dto;

import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class DepartmentResponseDto {

    private UUID deptId;
    private String deptName;
    private UUID hospitalId;
    private String hospitalName;
    private boolean active;

    public DepartmentResponseDto(UUID deptId, String deptName, UUID hospitalId, String hospitalName, boolean active) {
        this.deptId = deptId;
        this.deptName = deptName;
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.active = active;
    }
}
