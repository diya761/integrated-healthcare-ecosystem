package com.healthcare.backend.appointment.dto;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
public class RescheduleAppointmentDto {

    private UUID hospitalId;

    private UUID doctorId;

    private String departmentName;

    @NotNull 
    private LocalDate appointmentDate;

    private String timeSlot;
}
