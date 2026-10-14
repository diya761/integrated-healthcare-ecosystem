package com.healthcare.backend.appointment.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

import com.healthcare.backend.appointment.enums.AppointmentStatus;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class AppointmentResponseDto {

    private UUID id;

    private String hospitalName;

    private UUID doctorID;

    private String departmentName;

    private UUID patientId;

    private String tokenNo;

    private String description;
    
    private LocalDate appointmentDate;

    private String timeSlot;

    private AppointmentStatus status;

    private LocalDateTime bookedAt;

    public AppointmentResponseDto(UUID id, String hospitalName, UUID doctorID, String departmentName, 
                   UUID patientId, String tokenNo, String description, LocalDate appointmentDate, 
                   String timeSlot, AppointmentStatus status, LocalDateTime bookedAt) {
    this.id = id;
    this.hospitalName = hospitalName;
    this.doctorID = doctorID;
    this.departmentName = departmentName;
    this.patientId = patientId;
    this.tokenNo = tokenNo;
    this.description = description;
    this.appointmentDate = appointmentDate;
    this.timeSlot = timeSlot;
    this.status = status;
    this.bookedAt = bookedAt;
}

}
