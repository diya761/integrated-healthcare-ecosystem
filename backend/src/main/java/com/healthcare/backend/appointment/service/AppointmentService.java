package com.healthcare.backend.appointment.service;

import com.healthcare.backend.invoice.service.InvoiceService;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.appointment.dto.AppointmentResponseDto;
import com.healthcare.backend.appointment.dto.BookAppointmentDto;
import com.healthcare.backend.appointment.dto.RescheduleAppointmentDto;
import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.enums.AppointmentStatus;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.invoice.dto.CreateInvoiceDto;
import com.healthcare.backend.invoice.dto.CreateInvoiceItemDto;
import com.healthcare.backend.invoice.enums.InvoiceType;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Service
public class AppointmentService {

    private final InvoiceService invoiceService;
    private AppointmentRepository appointmentRepository;
    private HospitalRepository hospitalRepository;
    private HospitalJoinRepository hospitalJoinRepository;
    private UserRepository userRepository;
    private RoleRepository roleRepository;
    private ObjectMapper objectMapper;

    public AppointmentService(
            AppointmentRepository appointmentRepository, UserRepository userRepository,
            HospitalRepository hospitalRepository, RoleRepository roleRepository,
            HospitalJoinRepository hospitalJoinRepository, ObjectMapper objectMapper, 
            InvoiceService invoiceService) {
        this.appointmentRepository = appointmentRepository;
        this.hospitalRepository = hospitalRepository;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.objectMapper = objectMapper;
        this.invoiceService = invoiceService;
    }

    public String bookAppoitment(BookAppointmentDto request) {

        Hospital hospital = hospitalRepository
                .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No such active hospital exists."));

        HospitalUsersIdentity doctor = hospitalJoinRepository
                .findById(request.getDoctorId())
                .orElseThrow(() -> new RuntimeException("No such doctor exists."));

        Users patient = userRepository.findByEmailAndEnabledTrue(request.getPatientEmail())
                .orElseThrow(() -> new RuntimeException("User not found."));

        Role role = roleRepository.findByNameAndHospitalAndActiveTrue("ROLE_PATIENT", hospital)
                .orElseThrow(() -> new RuntimeException("Role not found."));

        HospitalUsersIdentity patientHospitalIdentity = hospitalJoinRepository
                .findByUserAndHospitalAndRole(patient, hospital, role)
                .orElse(null);

        // if user is not yet a patient in hospital, then making it
        if (patientHospitalIdentity == null) {

            HospitalUsersIdentity newIdentity = new HospitalUsersIdentity();
            newIdentity.setRole(role);
            newIdentity.setHospital(hospital);
            newIdentity.setUser(patient);

            patientHospitalIdentity = hospitalJoinRepository.save(newIdentity);
        }

        Appointment appointment = new Appointment();
        appointment.setHospital(hospital);
        appointment.setDoctor(doctor);
        appointment.setPatient(patientHospitalIdentity);
        appointment.setAppointmentDate(request.getAppointmentDate());

        if (request.getDescription() != null)
            appointment.setDescription(request.getDescription());

        if (request.getTimeSlot() != null)
            appointment.setTimeSlot(request.getTimeSlot());

        Appointment saved = appointmentRepository.save(appointment);

        return "Appointment booked. Your token number is: " + saved.getTokenNo();
    }

    public List<AppointmentResponseDto> viewAllAppointmentsByDoctor(
            UUID doctorId, LocalDate appointmentDate, String timeSlot) {

        HospitalUsersIdentity doctor = hospitalJoinRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found."));

        List<Appointment> appointments = new ArrayList<>();

        if (appointmentDate != null && timeSlot != null) {

            appointments = appointmentRepository.findByDoctorAndAppointmentDateAndTimeSlot(
                    doctor, appointmentDate, timeSlot);
        } else if (appointmentDate == null) {

            appointments = appointmentRepository.findByDoctorAndTimeSlot(doctor, timeSlot);
        } else if (timeSlot == null) {

            appointments = appointmentRepository.findByDoctorAndAppointmentDate(doctor, appointmentDate);
        } else {
            appointments = appointmentRepository.findByDoctor(doctor);
        }

        return appointments.stream().map(
                appointment -> new AppointmentResponseDto(
                        appointment.getId(),
                        appointment.getHospital().getName(),
                        appointment.getDoctor().getId(),
                        appointment.getPatient().getId(),
                        appointment.getTokenNo(),
                        appointment.getDescription(),
                        appointment.getAppointmentDate(),
                        appointment.getTimeSlot(),
                        appointment.getStatus(),
                        appointment.getBookedAt()))
                .toList();
    }

    public List<AppointmentResponseDto> viewAllAppointments(
            UUID hospitalId, LocalDate appointmentDate, String timeSlot) {

        Hospital hospital = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No such active hospital exists."));

        List<Appointment> appointments = new ArrayList<>();

        if (appointmentDate != null && timeSlot != null) {

            appointments = appointmentRepository.findByHospitalAndAppointmentDateAndTimeSlot(
                    hospital, appointmentDate, timeSlot);
        } else if (appointmentDate == null) {

            appointments = appointmentRepository.findByHospitalAndTimeSlot(hospital, timeSlot);
        } else if (timeSlot == null) {

            appointments = appointmentRepository.findByHospitalAndAppointmentDate(hospital, appointmentDate);
        } else {
            appointments = appointmentRepository.findByHospital(hospital);
        }

        return appointments.stream().map(
                appointment -> new AppointmentResponseDto(
                        appointment.getId(),
                        appointment.getHospital().getName(),
                        appointment.getDoctor().getId(),
                        appointment.getPatient().getId(),
                        appointment.getTokenNo(),
                        appointment.getDescription(),
                        appointment.getAppointmentDate(),
                        appointment.getTimeSlot(),
                        appointment.getStatus(),
                        appointment.getBookedAt()))
                .toList();
    }

    public String cancelAppointment(UUID appointmentId) {

        Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                .orElseThrow(() -> new RuntimeException("No such active appointment found."));

        appointment.setStatus(AppointmentStatus.CANCELLED);

        appointmentRepository.save(appointment);

        return "Appointment: " + appointmentId + " Cancelled.";
    }

    public String rescheduleApppointment(UUID appointmentId, RescheduleAppointmentDto request) {

        Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                .orElseThrow(() -> new RuntimeException("No such active appointment found."));

        if (request.getHospitalId() != null) {
            Hospital hospital = hospitalRepository
                    .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                    .orElseThrow(() -> new RuntimeException("No such active hospital exists."));

            appointment.setHospital(hospital);
        }
        if (request.getDoctorId() != null) {
            HospitalUsersIdentity doctor = hospitalJoinRepository
                    .findById(request.getDoctorId())
                    .orElseThrow(() -> new RuntimeException("No such doctor exists."));
            appointment.setDoctor(doctor);
        }
        if (request.getTimeSlot() != null)
            appointment.setTimeSlot(request.getTimeSlot());

        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setStatus(AppointmentStatus.RESCHEDULED);

        appointmentRepository.save(appointment);

        return "Appointment: " + appointmentId + " is rescheduled.";
    }

    public String changeStatusOfAppointment(UUID appointmentId, AppointmentStatus status) {

        Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                .orElseThrow(() -> new RuntimeException("No such active appointment found."));

        appointment.setStatus(status);

        appointmentRepository.save(appointment);

        return "Appointment status: " + status;
    }

    public String startConsultation(UUID appointmentId) {

        Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                .orElseThrow(() -> new RuntimeException("No such active appointment found."));

        appointment.setStatus(AppointmentStatus.IN_PROGRESS);

        appointmentRepository.save(appointment);

        CreateInvoiceDto invoice = new CreateInvoiceDto();

        invoice.setAppointmentId(appointmentId);
        invoice.setHospitalId(appointment.getHospital().getId());
        invoice.setPatientId(appointment.getPatient().getId());
        invoice.setInvoiceTotal(invoice.getInvoiceTotal()
                .add(appointment.getDoctor().getDepartmentConsultationFee()
                        .get(appointment.getDepartment())));

        CreateInvoiceItemDto invoiceItem = new CreateInvoiceItemDto();
        invoiceItem.setInvoiceType(InvoiceType.CONSULTATION_FEE);
        invoiceItem.setItemTotal(appointment.getDoctor().getDepartmentConsultationFee()
                .get(appointment.getDepartment()));
        invoiceItem.setReferenceId(appointment.getDoctor().getId());
        invoiceItem.setInvoiceDetails(objectMapper.convertValue(appointment.getDoctor(),
                new TypeReference<Map<String, Object>>() {
                }));

        invoice.getItems().add(invoiceItem);

        invoiceService.createInvoice(invoice);

        return "Appointment status: IN_PROGRESS";
    }

}
