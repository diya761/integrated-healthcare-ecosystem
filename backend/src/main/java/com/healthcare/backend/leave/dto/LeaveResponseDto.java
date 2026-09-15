package com.healthcare.backend.leave.dto;

import java.time.LocalDate;

import com.healthcare.backend.leave.enums.LeaveStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class LeaveResponseDto {

    private String hospitalName;

    private String takenBy;

    private LocalDate startDate;

    private LocalDate endDate;

    private String reason;

    private LeaveStatus status;

    private String approvedBy;

}
