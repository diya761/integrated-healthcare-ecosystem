package com.healthcare.backend.department.dto;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class DepartmentResponseDto {

    private UUID deptId;
    private String deptName;
    private UUID hospitalId;
    private String hospitalName;
    private boolean active;
}
