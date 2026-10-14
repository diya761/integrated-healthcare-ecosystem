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
public class BookAppointmentDto {

    @NotNull 
    private UUID hospitalId;

    @NotNull 
    private UUID doctorId;

    @NotNull 
    private String patientEmail;

    @NotNull
    private UUID departmentId;

    private String description;

    @NotNull 
    private LocalDate appointmentDate;

    private String timeSlot;

    public BookAppointmentDto(UUID hospitalId, UUID doctorId, String patientEmail, 
                                  UUID departmentId, String description, 
                                  LocalDate appointmentDate, String timeSlot) {
    this.hospitalId = hospitalId;
    this.doctorId = doctorId;
    this.patientEmail = patientEmail;
    this.departmentId = departmentId;
    this.description = description;
    this.appointmentDate = appointmentDate;
    this.timeSlot = timeSlot;
}

}

