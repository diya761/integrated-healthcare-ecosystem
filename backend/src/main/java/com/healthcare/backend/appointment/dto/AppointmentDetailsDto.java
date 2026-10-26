package com.healthcare.backend.appointment.dto;

import java.time.LocalDate;
import java.util.UUID;

import com.healthcare.backend.appointment.enums.AppointmentStatus;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AppointmentDetailsDto {
    private UUID id;
    private UUID ehrId;
    private UUID prescriptionId;
    private UUID labOrderId;
    private UUID doctorID;
    private String doctorName;
    private String departmentName;
    private UUID patientId;
    private String patientName;
    private int age;
    private String tokenNo;
    private String description;
    private LocalDate appointmentDate;
    private String timeSlot;
    private AppointmentStatus status;

      public AppointmentDetailsDto(UUID id, UUID ehrId, UUID prescriptionId, UUID labOrderId, UUID doctorID, String doctorName,
                                 String departmentName, UUID patientId, String patientName, int age, String tokenNo, String description, 
                                 LocalDate appointmentDate, String timeSlot, AppointmentStatus status) {
        this.id = id;
        this.ehrId = ehrId;
        this.prescriptionId = prescriptionId;
        this.labOrderId = labOrderId;
        this.doctorID = doctorID;
        this.doctorName = doctorName;
        this.departmentName = departmentName;
        this.patientId = patientId;
        this.patientName = patientName;
        this.age = age;
        this.tokenNo = tokenNo;
        this.description = description;
        this.appointmentDate = appointmentDate;
        this.timeSlot = timeSlot;
        this.status = status;
    }

}
