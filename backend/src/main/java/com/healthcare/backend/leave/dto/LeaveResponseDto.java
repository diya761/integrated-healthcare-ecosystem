package com.healthcare.backend.leave.dto;

import java.time.LocalDate;

import com.healthcare.backend.leave.enums.LeaveStatus;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor  
public class LeaveResponseDto {

    private String hospitalName;

    private String takenBy;

    private LocalDate startDate;

    private LocalDate endDate;

    private String reason;

    private LeaveStatus status;

    private String approvedBy;

    public LeaveResponseDto(String hospitalName, String takenBy, LocalDate startDate, LocalDate endDate, String reason, LeaveStatus status, String approvedBy) {
        this.hospitalName = hospitalName;
        this.takenBy = takenBy;
        this.startDate = startDate;
        this.endDate = endDate;
        this.reason = reason;
        this.status = status;
        this.approvedBy = approvedBy;
    }
}
