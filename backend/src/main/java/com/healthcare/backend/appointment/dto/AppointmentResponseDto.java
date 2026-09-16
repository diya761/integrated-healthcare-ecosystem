package com.healthcare.backend.appointment.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

import com.healthcare.backend.appointment.enums.AppointmentStatus;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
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
}
