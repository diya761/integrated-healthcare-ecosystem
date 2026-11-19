package com.healthcare.backend.leave.service;

import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.appointment.service.AppointmentService;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;
import com.healthcare.backend.user.service.UserService;

import jakarta.transaction.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.appointment.dto.RescheduleAppointmentDto;
import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.enums.AppointmentStatus;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.leave.dto.LeaveApplyDto;
import com.healthcare.backend.leave.dto.LeaveResponseDto;
import com.healthcare.backend.leave.entity.Leave;
import com.healthcare.backend.leave.enums.LeaveStatus;
import com.healthcare.backend.leave.repository.LeaveRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;

@Service
public class LeaveService {

        private final NotificationService notificationService;
        private final UserRepository userRepository;
        private final AppointmentService appointmentService;
        private final AppointmentRepository appointmentRepository;
        private final HospitalJoinRepository hospitalJoinRepository;
        private final UserService userService;
        private final RoleRepository roleRepository;
        private final HospitalRepository hospitalRepository;
        private LeaveRepository leaveRepository;

        public LeaveService(LeaveRepository leaveRepository, HospitalRepository hospitalRepository,
                        RoleRepository roleRepository, UserService userService,
                        HospitalJoinRepository hospitalJoinRepository, AppointmentRepository appointmentRepository,
                        AppointmentService appointmentService, UserRepository userRepository,
                        NotificationService notificationService) {
                this.leaveRepository = leaveRepository;
                this.hospitalRepository = hospitalRepository;
                this.roleRepository = roleRepository;
                this.userService = userService;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.appointmentRepository = appointmentRepository;
                this.appointmentService = appointmentService;
                this.userRepository = userRepository;
                this.notificationService = notificationService;
        }

        @Auditable(action = "LEAVE_APPLIED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public void applyForLeave(LeaveApplyDto request) {

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "No hospital exists with id: " + request.getHospitalId()));

                Role role = roleRepository
                                .findByNameAndHospitalAndActiveTrue(request.getRoleName(), hospital)
                                .orElseThrow(() -> new ResourceNotFoundException("No such role exists"));

                HospitalUsersIdentity takenBy = hospitalJoinRepository
                                .findByUserAndHospitalAndRole(userService.fetchCurrentUser(), hospital, role)
                                .orElseThrow(() -> new ResourceNotFoundException("No such user exits with this role."));

                Leave leave = new Leave();
                leave.setHospital(hospital);
                leave.setTakenBy(takenBy);
                leave.setStartDate(request.getStartDate());
                leave.setEndDate(request.getEndDate());
                leave.setReason(request.getReason());

                Users admin = userRepository.findHospitalAdmin(hospital.getId()).orElse(null);

                Role roleAdmin = roleRepository
                                .findByNameAndHospitalAndActiveTrue("ROLE_HOSPITAL_ADMIN", hospital)
                                .orElseThrow(() -> new ResourceNotFoundException("No such role exists"));

                HospitalUsersIdentity adminIdentity = hospitalJoinRepository
                                .findByUserAndHospitalAndRole(admin, hospital, roleAdmin).orElse(null);

                leave.setHandledBy(adminIdentity);

                leaveRepository.save(leave);

                if (admin != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        admin.getId(),
                                        "LEAVE_APPLICATION",
                                        "A leave application by: " + takenBy.getUser().getEmail()
                                                        + " is waiting your approval");
                        notificationService.createNotification(notifcation);
                }

        }

        @Transactional 
        @Auditable(action = "LEAVE_APPROVED", entityType = "LEAVE", entityId = "#leaveId")
        public String approveLeave(UUID leaveId) {

                Leave leave = leaveRepository.findByIdAndStatus(leaveId, LeaveStatus.PENDING)
                                .orElseThrow(() -> new ResourceNotFoundException("No such leave request exists."));

                Hospital hospital = leave.getHospital();

                Role role = roleRepository
                                .findByNameAndHospitalAndActiveTrue("ROLE_HOSPITAL_ADMIN", hospital)
                                .orElseThrow(() -> new ResourceNotFoundException("No such role exists"));

                HospitalUsersIdentity approvedBy = hospitalJoinRepository
                                .findByUserAndHospitalAndRole(userService.fetchCurrentUser(), hospital, role)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "No such user exits with the role admin."));

                leave.setHandledBy(approvedBy);
                leave.setStatus(LeaveStatus.APPROVED);

                HospitalUsersIdentity takenBy = leave.getTakenBy();

                // if leave taken be a doctor then reschedule his appointments
                if (takenBy.getRole().getName().equals("ROLE_DOCTOR")) {
                        List<Appointment> appointments = appointmentRepository.findByDoctorAndStatus(takenBy,
                                        AppointmentStatus.SCHEDULED);

                        if (!appointments.isEmpty()) {
                                for (Appointment a : appointments) {
                                        if (a.getAppointmentDate().compareTo(leave.getStartDate()) >= 0
                                                        && a.getAppointmentDate()
                                                                        .compareTo(leave.getEndDate()) <= 0) {
                                                RescheduleAppointmentDto newAppointment = new RescheduleAppointmentDto();
                                                newAppointment.setDoctorId(a.getDoctor().getId());
                                                newAppointment.setHospitalId(hospital.getId());
                                                newAppointment.setAppointmentDate(leave.getEndDate().plusDays(1));

                                                appointmentService.rescheduleApppointment(a.getId(), newAppointment);
                                        }
                                }
                        }
                }

                leaveRepository.save(leave);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                takenBy.getUser().getId(),
                                "LEAVE_APPLICATION_APPROVED",
                                "Leave application: " + leave.getId()
                                                + " has been approved");
                notificationService.createNotification(notifcation);

                return "Leave for user:" + leave.getTakenBy().getUser().getEmail() + "approved successfully.";
        }

        // view all hospital leave
        public List<LeaveResponseDto> viewAllHospitalLeaves(UUID hospitalId) {

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "No hospital exists with id: " + hospitalId));

                List<Leave> leaves = leaveRepository.findByHospital(hospital);

                return leaves.stream().map(leave -> new LeaveResponseDto(
                                leave.getId(),
                                leave.getTakenBy().getRole().getName(),
                                leave.getHospital().getName(),
                                leave.getTakenBy().getUser().getEmail(),
                                leave.getStartDate(),
                                leave.getEndDate(),
                                leave.getReason(),
                                leave.getStatus(),
                                leave.getHandledBy().getUser().getEmail())).toList();
        }

        // view my leave
        public List<LeaveResponseDto> viewAllMyLeaves() {

                List<Leave> leaves = new ArrayList<>();

                List<HospitalUsersIdentity> identities = hospitalJoinRepository
                                .findByUser(userService.fetchCurrentUser());

                for (HospitalUsersIdentity user : identities) {
                        leaves.addAll(leaveRepository.findByTakenBy(user));
                }

                return leaves.stream().map(leave -> new LeaveResponseDto(
                                leave.getId(),
                                leave.getTakenBy().getRole().getName(),
                                leave.getHospital().getName(),
                                leave.getTakenBy().getUser().getEmail(),
                                leave.getStartDate(),
                                leave.getEndDate(),
                                leave.getReason(),
                                leave.getStatus(),
                                leave.getHandledBy().getUser().getEmail())).toList();
        }

        @Auditable(action = "LEAVE_REJECTED", entityType = "LEAVE", entityId = "#leaveId")
        public String rejectLeave(UUID leaveId) {

                Leave leave = leaveRepository.findByIdAndStatus(leaveId, LeaveStatus.PENDING)
                                .orElseThrow(() -> new ResourceNotFoundException("No such leave request exists."));

                Hospital hospital = leave.getHospital();

                Role role = roleRepository
                                .findByNameAndHospitalAndActiveTrue("ROLE_HOSPITAL_ADMIN", hospital)
                                .orElseThrow(() -> new ResourceNotFoundException("No such role exists"));

                HospitalUsersIdentity rejectedBy = hospitalJoinRepository
                                .findByUserAndHospitalAndRole(userService.fetchCurrentUser(), hospital, role)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "No such user exits with the role admin."));

                leave.setHandledBy(rejectedBy);
                leave.setStatus(LeaveStatus.REJECTED);

                leaveRepository.save(leave);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                leave.getTakenBy().getUser().getId(),
                                "LEAVE_APPLICATION_REJECTED",
                                "Leave application: " + leave.getId()
                                                + " has been rejected.");
                notificationService.createNotification(notifcation);

                return "Leave for user:" + leave.getTakenBy().getUser().getEmail() + "rejected successfully.";
        }

        @Auditable(action = "LEAVE_CANCELLED", entityType = "LEAVE", entityId = "#leaveId")
        public String cancelLeave(UUID leaveId) {

                Leave leave = leaveRepository
                                .findByIdAndStatusNotRejectedNotCancelled(leaveId, LeaveStatus.REJECTED,
                                                LeaveStatus.CANCELLED)
                                .orElseThrow(() -> new ResourceNotFoundException("No such leave request exists."));

                leave.setStatus(LeaveStatus.CANCELLED);

                leaveRepository.save(leave);
                return "Leave for user:" + leave.getTakenBy().getUser().getEmail() + "cancelled successfully.";
        }
}
