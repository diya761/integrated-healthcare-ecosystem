package com.healthcare.backend.appointment.service;

import com.healthcare.backend.department.repository.DepartmentRepository;
import com.healthcare.backend.ehr.entity.Ehr;
import com.healthcare.backend.ehr.repository.EhrRepository;
import com.healthcare.backend.invoice.service.InvoiceService;
import com.healthcare.backend.laborder.dto.CreateLabOrderDto;
import com.healthcare.backend.laborder.dto.LabOrderResponseDto;
import com.healthcare.backend.laborder.entity.LabOrder;
import com.healthcare.backend.laborder.repository.LabOrderRepository;
import com.healthcare.backend.laborder.service.LabOrderService;
import com.healthcare.backend.leave.entity.Leave;
import com.healthcare.backend.leave.repository.LeaveRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.prescription.entity.Prescription;
import com.healthcare.backend.prescription.repository.PrescriptionRepository;
import com.healthcare.backend.prescription.service.PrescriptionService;
import com.healthcare.backend.user.service.UserService;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.Map;
import java.util.List;
import java.util.UUID;


import java.math.BigDecimal;

import org.springframework.stereotype.Service;

import com.healthcare.backend.appointment.dto.AppointmentDetailsDto;
import com.healthcare.backend.appointment.dto.AppointmentResponseDto;
import com.healthcare.backend.appointment.dto.BookAppointmentDto;
import com.healthcare.backend.appointment.dto.RescheduleAppointmentDto;
import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.enums.AppointmentStatus;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.department.entity.Department;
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

import jakarta.transaction.Transactional;

@Service
public class AppointmentService {

        private final UserService userService;
        private final EhrRepository ehrRepository;
        private final PrescriptionRepository prescriptionRepository;
        private final LabOrderService labOrderService;
        private final PrescriptionService prescriptionService;
        private final LabOrderRepository labOrderRepository;
        private final DepartmentRepository departmentRepository;
        private final NotificationService notificationService;
        private final LeaveRepository leaveRepository;
        private final InvoiceService invoiceService;
        private AppointmentRepository appointmentRepository;
        private HospitalRepository hospitalRepository;
        private HospitalJoinRepository hospitalJoinRepository;
        private UserRepository userRepository;
        private RoleRepository roleRepository;

        public AppointmentService(
                        AppointmentRepository appointmentRepository, UserRepository userRepository,
                        HospitalRepository hospitalRepository, RoleRepository roleRepository,
                        HospitalJoinRepository hospitalJoinRepository,
                        InvoiceService invoiceService, LeaveRepository leaveRepository,
                        NotificationService notificationService, DepartmentRepository departmentRepository,
                        LabOrderRepository labOrderRepository, PrescriptionService prescriptionService,
                        LabOrderService labOrderService, PrescriptionRepository prescriptionRepository,
                        EhrRepository ehrRepository, UserService userService) {
                this.appointmentRepository = appointmentRepository;
                this.hospitalRepository = hospitalRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.userRepository = userRepository;
                this.roleRepository = roleRepository;
                this.invoiceService = invoiceService;
                this.leaveRepository = leaveRepository;
                this.notificationService = notificationService;
                this.departmentRepository = departmentRepository;
                this.labOrderRepository = labOrderRepository;
                this.prescriptionService = prescriptionService;
                this.labOrderService = labOrderService;
                this.prescriptionRepository = prescriptionRepository;
                this.ehrRepository = ehrRepository;
                this.userService = userService;
        }

        @Auditable(action = "APPOINTMENT_BOOKED", entityType = "DOCTOR", entityId = "#request.doctorId")
        public String bookAppointment(BookAppointmentDto request) {

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active hospital exists."));

                Role roleDoctor = roleRepository.findByNameAndHospitalAndActiveTrue("ROLE_DOCTOR", hospital)
                                .orElseThrow(() -> new ResourceNotFoundException("Doctor Role not found."));

                Users doctorUser = userRepository.findById(request.getDoctorId())
                                .orElseThrow(() -> new ResourceNotFoundException("Doctor User not found."));

                HospitalUsersIdentity doctor = hospitalJoinRepository
                                .findByUserAndHospitalAndRole(doctorUser, hospital, roleDoctor)
                                .orElseThrow(() -> new ResourceNotFoundException("No such doctor exists."));

                Users patient = userRepository.findByEmailAndEnabledTrue(request.getPatientEmail())
                                .orElseThrow(() -> new ResourceNotFoundException("Patient User not found."));

                Role role = roleRepository.findByNameAndHospitalAndActiveTrue("ROLE_PATIENT", hospital)
                                .orElseThrow(() -> new ResourceNotFoundException("Patient Role not found."));

                HospitalUsersIdentity patientHospitalIdentity = hospitalJoinRepository
                                .findByUserAndHospitalAndRole(patient, hospital, role)
                                .orElse(null);

                Department department = departmentRepository.findByIdAndActiveTrue(request.getDepartmentId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such active department exists."));

                // if user is not yet a patient in hospital, then making it
                if (patientHospitalIdentity == null) {

                        HospitalUsersIdentity newIdentity = new HospitalUsersIdentity();
                        newIdentity.setRole(role);
                        newIdentity.setHospital(hospital);
                        newIdentity.setUser(patient);

                        patientHospitalIdentity = hospitalJoinRepository.save(newIdentity);
                }

                List<Appointment> existing = appointmentRepository
                                .findByHospitalAndDoctorAndDepartmentAndPatientAndAppointmentDate(hospital, doctor,
                                                department, patientHospitalIdentity, request.getAppointmentDate());

                if (!existing.isEmpty()) {
                        throw new DuplicateResourceException(
                                        "An appointment is already scheduled for this patient, date, and department.");
                }
                List<Leave> leaves = leaveRepository.findByTakenBy(doctor);

                for (Leave leave : leaves) {
                        if (leave != null && request.getAppointmentDate() != null
                                        && leave.getStartDate() != null
                                        && leave.getEndDate() != null) {

                                if (request.getAppointmentDate().compareTo(leave.getStartDate()) >= 0
                                                && request.getAppointmentDate().compareTo(leave.getEndDate()) <= 0) {
                                        // Appointment is during the leave period, request reschedule
                                        throw new RuntimeException("Requested Doctor is on leave on this specific appointment date, please select some other date.");

                                }
                        }
                }

                Appointment appointment = new Appointment();
                appointment.setHospital(hospital);
                appointment.setDepartment(department);
                appointment.setDoctor(doctor);
                appointment.setPatient(patientHospitalIdentity);
                System.out.println(patientHospitalIdentity.getUser().getId());
                appointment.setAppointmentDate(request.getAppointmentDate());

                if (request.getDescription() != null)
                        appointment.setDescription(request.getDescription());

                if (request.getTimeSlot() != null)
                        appointment.setTimeSlot(request.getTimeSlot());

                Appointment saved = appointmentRepository.save(appointment);

                CreateNotificationDto notification = new CreateNotificationDto(
                                doctor.getUser().getId(),
                                "APPOINTMENT_BOOKED",
                                "Appointment booked for department:" + appointment.getDepartment().getName()
                                                + " at " + appointment.getHospital().getName() + " hospital for date:"
                                                + appointment.getAppointmentDate());
                notificationService.createNotification(notification);

                return "Appointment booked. Your token number is: " + saved.getTokenNo();
        }

        public List<AppointmentResponseDto> viewAllAppointmentsByDoctor(
                        UUID doctorId) {

                Users user = userRepository.findByIdAndEnabledTrue(doctorId)
                                .orElseThrow(() -> new ResourceNotFoundException("Doctor User not found."));

                List<HospitalUsersIdentity> doctorIdentities = hospitalJoinRepository.findByUser(user).stream()
                                .filter(identity -> identity.getRole().getName().equals("ROLE_DOCTOR")).toList();

                List<Appointment> allAppointments = new ArrayList<>();

                for (HospitalUsersIdentity identity : doctorIdentities) {
                        System.out.println(identity.getId());

                        System.out.println(identity.getRole().getName());
                        List<Appointment> appointments = new ArrayList<>();

                        appointments = appointmentRepository.findByDoctor(identity);

                        allAppointments.addAll(appointments);

                }
                return allAppointments.stream().map(appointment -> {

                        var userProfile = userService.viewProfile(appointment.getPatient().getUser().getId());
                        String fullName = userProfile.getFirstName() + " " + userProfile.getLastName();

                        Map<Department, BigDecimal> feeMap = appointment.getDoctor().getDepartmentConsultationFee();
                        BigDecimal actualFee = (feeMap != null && feeMap.containsKey(appointment.getDepartment()))
                                        ? feeMap.get(appointment.getDepartment())
                                        : BigDecimal.valueOf(0.00);

                        return new AppointmentResponseDto(
                                        appointment.getId(),
                                        appointment.getHospital().getName(),
                                        appointment.getDoctor().getId(),
                                        fullName,
                                        actualFee,
                                        appointment.getDepartment().getName(),
                                        appointment.getPatient().getId(),
                                        appointment.getTokenNo(),
                                        appointment.getDescription(),
                                        appointment.getAppointmentDate(),
                                        appointment.getTimeSlot(),
                                        appointment.getStatus(),
                                        appointment.getBookedAt());
                })
                                .toList();
        }

        public List<AppointmentResponseDto> viewAllAppointments(
                        UUID hospitalId, LocalDate appointmentDate, String timeSlot) {

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active hospital exists."));

                List<Appointment> appointments = new ArrayList<>();

                if (appointmentDate != null && timeSlot != null) {

                        appointments = appointmentRepository.findByHospitalAndAppointmentDateAndTimeSlot(
                                        hospital, appointmentDate, timeSlot);
                } else if (appointmentDate == null) {

                        appointments = appointmentRepository.findByHospitalAndTimeSlot(hospital, timeSlot);
                } else if (timeSlot == null) {

                        appointments = appointmentRepository.findByHospitalAndAppointmentDate(hospital,
                                        appointmentDate);
                } else {
                        appointments = appointmentRepository.findByHospital(hospital);
                }

                return appointments.stream().map(appointment -> {

                        var userProfile = userService.viewProfile(appointment.getPatient().getUser().getId());
                        String fullName = userProfile.getFirstName() + " " + userProfile.getLastName();

                        Map<Department, BigDecimal> feeMap = appointment.getDoctor().getDepartmentConsultationFee();
                        BigDecimal actualFee = (feeMap != null && feeMap.containsKey(appointment.getDepartment()))
                                        ? feeMap.get(appointment.getDepartment())
                                        : BigDecimal.valueOf(0.00);

                        return new AppointmentResponseDto(
                                        appointment.getId(),
                                        appointment.getHospital().getName(),
                                        appointment.getDoctor().getId(),
                                        fullName,
                                        actualFee,
                                        appointment.getDepartment().getName(),
                                        appointment.getPatient().getId(),
                                        appointment.getTokenNo(),
                                        appointment.getDescription(),
                                        appointment.getAppointmentDate(),
                                        appointment.getTimeSlot(),
                                        appointment.getStatus(),
                                        appointment.getBookedAt());
                })
                                .toList();
        }

        public List<AppointmentResponseDto> viewMyAppointments(UUID userId) {
                Users user = userRepository.findByIdAndEnabledTrue(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("Patient User not found."));

                List<HospitalUsersIdentity> patients = hospitalJoinRepository.findByUser(user);

                List<Appointment> appointments = new ArrayList<>();

                for (HospitalUsersIdentity patient : patients) {
                        appointments.addAll(appointmentRepository.findByPatient(patient));
                }

                return appointments.stream().map(appointment -> {

                        var userProfile = userService.viewProfile(appointment.getPatient().getUser().getId());
                        String fullName = userProfile.getFirstName() + " " + userProfile.getLastName();

                        Map<Department, BigDecimal> feeMap = appointment.getDoctor().getDepartmentConsultationFee();
                        BigDecimal actualFee = (feeMap != null && feeMap.containsKey(appointment.getDepartment()))
                                        ? feeMap.get(appointment.getDepartment())
                                        : BigDecimal.valueOf(0.00);

                        return new AppointmentResponseDto(
                                        appointment.getId(),
                                        appointment.getHospital().getName(),
                                        appointment.getDoctor().getId(),
                                        fullName,
                                        actualFee,
                                        appointment.getDepartment().getName(),
                                        appointment.getPatient().getId(),
                                        appointment.getTokenNo(),
                                        appointment.getDescription(),
                                        appointment.getAppointmentDate(),
                                        appointment.getTimeSlot(),
                                        appointment.getStatus(),
                                        appointment.getBookedAt());
                })
                                .toList();
        }

        @Auditable(action = "APPOINTMENT_CANCELLED", entityType = "APPOINTMENT", entityId = "#appointmentId")
        public String cancelAppointment(UUID appointmentId) {

                Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active appointment found."));

                appointment.setStatus(AppointmentStatus.CANCELLED);

                appointmentRepository.save(appointment);

                CreateNotificationDto notification = new CreateNotificationDto(
                                appointment.getPatient().getUser().getId(),
                                "APPOINTMENT_CANCELLED",
                                "Appointment cancelled for department:" + appointment.getDepartment().getName()
                                                + " at " + appointment.getHospital().getName() + " hospital for date:"
                                                + appointment.getAppointmentDate());
                notificationService.createNotification(notification);

                return "Appointment: " + appointmentId + " Cancelled.";
        }

        @Auditable(action = "APPOINTMENT_RESCHEDULED", entityType = "APPOINTMENT", entityId = "#appointmentId")
        public String rescheduleApppointment(UUID appointmentId, RescheduleAppointmentDto request) {

                Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active appointment found."));

                if (request.getHospitalId() != null) {
                        Hospital hospital = hospitalRepository
                                        .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such active hospital exists."));

                        appointment.setHospital(hospital);
                }
                if (request.getDoctorId() != null) {
                        HospitalUsersIdentity doctor = hospitalJoinRepository
                                        .findById(request.getDoctorId())
                                        .orElseThrow(() -> new ResourceNotFoundException("No such doctor exists."));
                        appointment.setDoctor(doctor);
                }
                if (request.getDepartmentName() != null) {
                        Department department = departmentRepository
                                        .findByNameAndActiveTrue(request.getDepartmentName())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such active department exists."));
                        appointment.setDepartment(department);
                }
                if (request.getTimeSlot() != null)
                        appointment.setTimeSlot(request.getTimeSlot());

                appointment.setAppointmentDate(request.getAppointmentDate());
                appointment.setStatus(AppointmentStatus.RESCHEDULED);

                appointmentRepository.save(appointment);

                CreateNotificationDto notification = new CreateNotificationDto(
                                appointment.getPatient().getUser().getId(),
                                "APPOINTMENT_RESCHEDULED",
                                "Appointment with token: " + appointment.getTokenNo()
                                                + " rescheduled. \nDetails: \nDoctor: "
                                                + appointment.getDoctor().getUser().getEmail() + "\nDepartment: "
                                                + appointment.getDepartment().getName()
                                                + " at " + appointment.getHospital().getName() + " hospital \nDate: "
                                                + appointment.getAppointmentDate());
                notificationService.createNotification(notification);

                return "Appointment: " + appointmentId + " is rescheduled.";
        }

        @Auditable(action = "APPOINTMENT_STATUS_CHANGED", entityType = "APPOINTMENT", entityId = "#appointmentId")
        public String changeStatusOfAppointment(UUID appointmentId, AppointmentStatus status) {

                Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active appointment found."));

                appointment.setStatus(status);

                appointmentRepository.save(appointment);

                return "Appointment status: " + status;
        }

        @Transactional
        @Auditable(action = "APPOINTMENT_STARTED", entityType = "APPOINTMENT", entityId = "#appointmentId")
        public void startConsultation(UUID appointmentId) {

                Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active appointment found."));

                appointment.setStatus(AppointmentStatus.IN_PROGRESS);

                CreateLabOrderDto order = new CreateLabOrderDto();
                order.setAppointmentId(appointment.getId());
                order.setHospitalId(appointment.getHospital().getId());
                order.setPatientEmail(appointment.getPatient().getUser().getEmail());

                LabOrderResponseDto dto = labOrderService.createLabOrder(order);
                appointment.setLabOrder(labOrderRepository.findById(dto.getLabOrderId()).orElse(null));


                appointmentRepository.save(appointment);
                prescriptionService.addPrescription(appointmentId);

                CreateInvoiceDto invoice = new CreateInvoiceDto();

                invoice.setAppointmentId(appointmentId);
                invoice.setHospitalId(appointment.getHospital().getId());
                invoice.setPatientId(appointment.getPatient().getUser().getId());
                invoice.setInvoiceTotal(appointment.getDoctor().getDepartmentConsultationFee()
                                .get(appointment.getDepartment()));

                CreateInvoiceItemDto invoiceItem = new CreateInvoiceItemDto();
                invoiceItem.setInvoiceType(InvoiceType.CONSULTATION_FEE);
                invoiceItem.setItemTotal(appointment.getDoctor().getDepartmentConsultationFee()
                                .get(appointment.getDepartment()));
                invoiceItem.setReferenceId(appointment.getDoctor().getId());
                invoiceItem.getInvoiceDetails().put("doctorEmail", appointment.getDoctor().getUser().getEmail());
                invoiceItem.getInvoiceDetails().put("departmentName", appointment.getDepartment().getName());

                invoice.getItems().add(invoiceItem);

                invoiceService.createInvoice(invoice);
        }

        public AppointmentDetailsDto viewAppointment(UUID appointmentId) {
                Appointment appointment = appointmentRepository.findByIdAndNotCancelledOrCompleted(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active appointment found."));

                Ehr ehr = ehrRepository.findByAppointment(appointment).orElse(null);

                LabOrder order = labOrderRepository.findByAppointment(appointment).orElse(null);

                Prescription prescription = prescriptionRepository.findByAppointment(appointment).orElse(null);

                var profilePatient = userService.viewProfile(appointment.getPatient().getUser().getId());
                var profileDoctor = userService.viewProfile(appointment.getDoctor().getUser().getId());

                Integer agePatient = Period.between(profilePatient.getDateOfBirth(), LocalDate.now()).getYears();
                
                String fullNamePatient = profilePatient.getFirstName() + " " + profilePatient.getLastName();
                String fullNameDoctor = profileDoctor.getFirstName() + " " + profileDoctor.getLastName();


                return new AppointmentDetailsDto(
                                appointment.getId(),
                                (ehr != null ? ehr.getId() : null),
                                prescription.getId(),
                                (order != null ? order.getId() :  null),
                                appointment.getDoctor().getId(),
                                fullNameDoctor,
                                appointment.getDepartment().getName(),
                                appointment.getPatient().getId(),
                                fullNamePatient,
                                agePatient,
                                appointment.getTokenNo(),
                                appointment.getDescription(),
                                appointment.getAppointmentDate(),
                                appointment.getTimeSlot(),
                                appointment.getStatus());

        }
}
