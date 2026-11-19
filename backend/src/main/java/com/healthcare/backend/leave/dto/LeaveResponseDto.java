package com.healthcare.backend.leave.dto;

import java.time.LocalDate;
import java.util.UUID;

import com.healthcare.backend.leave.enums.LeaveStatus;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor  
public class LeaveResponseDto {

    private UUID id;

    private String hospitalName;

    private String roleName;


    private String takenBy;

    private LocalDate startDate;

    private LocalDate endDate;

    private String reason;

    private LeaveStatus status;

    private String approvedBy;

    public LeaveResponseDto(UUID id, String roleName, String hospitalName, String takenBy, LocalDate startDate, LocalDate endDate, String reason, LeaveStatus status, String approvedBy) {
        this.id = id;
        this.roleName = roleName;
        this.hospitalName = hospitalName;
        this.takenBy = takenBy;
        this.startDate = startDate;
        this.endDate = endDate;
        this.reason = reason;
        this.status = status;
        this.approvedBy = approvedBy;
    }
}
