package com.healthcare.backend.leave.dto;

import java.time.LocalDate;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class LeaveApplyDto {

    private UUID hospitalId;

    private String roleName;

    private LocalDate startDate;

    private LocalDate endDate;

    private String reason;
}
