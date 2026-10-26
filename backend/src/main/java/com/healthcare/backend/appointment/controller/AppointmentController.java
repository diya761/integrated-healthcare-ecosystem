package com.healthcare.backend.appointment.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.appointment.dto.AppointmentDetailsDto;
import com.healthcare.backend.appointment.dto.AppointmentResponseDto;
import com.healthcare.backend.appointment.dto.BookAppointmentDto;
import com.healthcare.backend.appointment.dto.RescheduleAppointmentDto;
import com.healthcare.backend.appointment.enums.AppointmentStatus;
import com.healthcare.backend.appointment.service.AppointmentService;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/appointment")
public class AppointmentController {

    private AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping("/book")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> bookAppointment(@RequestBody BookAppointmentDto request) {

        String result = appointmentService.bookAppointment(request);
        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/doctor/view-all")
    // Only the doctor itself and a receptionist can view doctor appointments
    @PreAuthorize("@hospitalSecurity.canViewDoctorAppointments(#doctorId, 'VIEW_DOCTOR_APPOINTMENTS')")
    public ResponseEntity<List<AppointmentResponseDto>> viewAllAppointmentsByDoctor(
            @RequestParam UUID doctorId) {

        List<AppointmentResponseDto> appointments = appointmentService.viewAllAppointmentsByDoctor(doctorId);

        return ResponseEntity.ok(appointments);
    }

    @GetMapping("/hospital/view-all")
    // Only receptionist can view all hospital appointments
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#hospitalId, 'VIEW_HOSPITAL_APPOINTMENTS')")
    public ResponseEntity<List<AppointmentResponseDto>> viewAllAppointments(
            @RequestParam UUID hospitalId,
            @RequestParam(required = false) LocalDate appointmentDate,
            @RequestParam(required = false) String timeSlot) {

        List<AppointmentResponseDto> appointments = appointmentService.viewAllAppointments(hospitalId, appointmentDate,
                timeSlot);

        return ResponseEntity.ok(appointments);
    }

    @GetMapping("/patient/view-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<AppointmentResponseDto>> viewMyAppointments(
            @RequestParam UUID userId) {

        List<AppointmentResponseDto> appointments = appointmentService.viewMyAppointments(userId);

        return ResponseEntity.ok(appointments);
    }

    @PatchMapping("/cancel")
    // Only the doctor itself and a receptionist can cancel doctor appointments
    @PreAuthorize("@hospitalSecurity.canViewAppointmentDetails(#appointmentId, 'CANCEL_DOCTOR_APPOINTMENTS')")
    public ResponseEntity<Map<String, String>> cancelAppointment(@RequestParam UUID appointmentId) {

        String response = appointmentService.cancelAppointment(appointmentId);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PutMapping("/reschedule")
    // Only the doctor itself and a receptionist can reschedule its appointments
    @PreAuthorize("@hospitalSecurity.canViewAppointmentDetails(#appointmentId, 'RESCHEDULE_DOCTOR_APPOINTMENTS')")
    public ResponseEntity<Map<String, String>> rescheduleApppointment(
            @RequestParam UUID appointmentId,
            @RequestBody RescheduleAppointmentDto request) {

        String response = appointmentService.rescheduleApppointment(
                appointmentId, request);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/change-status")
    // Only the doctor itself and a receptionist can change status of doctor
    // appointments
    @PreAuthorize("@hospitalSecurity.canViewAppointmentDetails(#appointmentId, 'CHANGE_STATUS_DOCTOR_APPOINTMENTS')")
    public ResponseEntity<Map<String, String>> changeStatusOfAppointment(
            @RequestParam UUID appointmentId,
            @RequestParam AppointmentStatus status) {

        String response = appointmentService.changeStatusOfAppointment(appointmentId, status);

        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/start")
    // Only the doctor itself and a receptionist can start doctor appointments
    @PreAuthorize("@hospitalSecurity.canViewAppointmentDetails(#appointmentId, 'START_CONSULTATION')")
    public ResponseEntity<String> startConsultation(
            @RequestParam UUID appointmentId) {
        appointmentService.startConsultation(appointmentId);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/get-details")
    // Only the doctor, patient itself and a receptionist can view appointment details
    @PreAuthorize("@hospitalSecurity.canViewAppointmentDetails(#appointmentId, 'VIEW_APPOINTMENT')")
    public ResponseEntity<AppointmentDetailsDto> viewAppointment(
            @RequestParam UUID appointmentId) {
        AppointmentDetailsDto appointments = appointmentService.viewAppointment(appointmentId);

        return ResponseEntity.ok(appointments);
    }
}
