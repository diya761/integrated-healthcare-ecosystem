package com.healthcare.backend.appointment.dto;

import java.time.LocalDate;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class BookAppointmentDto {

    @NotNull 
    private UUID hospitalId;

    @NotNull 
    private UUID doctorId;

    @NotNull 
    private String patientEmail;

    @NotNull
    private String departmentName;

    private String description;

    @NotNull 
    private LocalDate appointmentDate;

    private String timeSlot;
}
