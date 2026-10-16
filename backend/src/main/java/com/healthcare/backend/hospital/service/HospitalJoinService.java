package com.healthcare.backend.hospital.service;

import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;

import com.healthcare.backend.user.repository.UserProfileRepository;
import com.healthcare.backend.user.repository.UserRepository;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.RequiredIdentifierMissingException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.common.exception.UnauthorizedActionException;
import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;
import com.healthcare.backend.hospital.dto.HospitalJoinDto;
import com.healthcare.backend.hospital.dto.HospitalJoinRequestViewDto;
import com.healthcare.backend.hospital.dto.HospitalJoinResponseDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalJoinRequestRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.UserProfile;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.service.UserService;

@Service
public class HospitalJoinService {

    private final UserProfileRepository userProfileRepository;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final PharmacyRepository pharmacyRepository;
    private HospitalJoinRepository hospitalJoinRepository;
    private HospitalRepository hospitalRepository;
    private DepartmentRepository departmentRepository;
    private LaboratoryRepository laboratoryRepository;
    private UserService userService;
    private RoleRepository roleRepository;
    private HospitalJoinRequestRepository hospitalJoinRequestRepository;

    public HospitalJoinService(HospitalJoinRepository hospitalJoinRepository,
            HospitalRepository hospitalRepository, DepartmentRepository departmentRepository,
            LaboratoryRepository laboratoryRepository, UserService userService,
            RoleRepository roleRepository, HospitalJoinRequestRepository hospitalJoinRequestRepository,
            PharmacyRepository pharmacyRepository, UserRepository userRepository,
            NotificationService notificationService, UserProfileRepository userProfileRepository) {
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.hospitalRepository = hospitalRepository;
        this.departmentRepository = departmentRepository;
        this.laboratoryRepository = laboratoryRepository;
        this.userService = userService;
        this.roleRepository = roleRepository;
        this.hospitalJoinRequestRepository = hospitalJoinRequestRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.userProfileRepository = userProfileRepository;
    }

    @Auditable(action = "HOSPITAL_JOIN_REQUEST_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
    public UUID joinHospitalRequest(HospitalJoinDto request) {
        UUID currentUserId = request.getUserId();

        Users currentUser = userRepository.findById(currentUserId).orElseThrow(
                () -> new ResourceNotFoundException("User not found"));

        if (request.getHospitalId() == null) {
            throw new IllegalArgumentException("Target hospital context is required.");
        }

        // Validate that the target institution exists and is currently operational
        Hospital hospital = hospitalRepository.findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Target hospital does not exist or is currently inactive."));

        Role role = roleRepository.findByNameAndHospitalAndActiveTrue(request.getRoleName(), hospital).orElse(null);

        // Prevent duplicate applications
        boolean alreadyApplied = hospitalJoinRequestRepository.existsDuplicateRequest(
                request.getHospitalId(), currentUserId, role.getName(), request.getDepartmentId(), request.getLabId(),
                request.getPharmacyId());
        if (alreadyApplied) {
            throw new IllegalStateException("An active application request is already pending for this hospital.");
        }

        // Ensuring only one hospital admin exists per hospital
        if (role != null &&
                request.getRoleName().equalsIgnoreCase("ROLE_HOSPITAL_ADMIN") &&
                hospitalJoinRepository.existsByRoleAndHospital(role, hospital)) {
            throw new IllegalArgumentException("Only one Hospital Admin can exists per hospital.");
        }

        HospitalJoinRequest joinRequest = new HospitalJoinRequest();
        joinRequest.setHospital(hospital);
        joinRequest.setUser(currentUser);
        joinRequest.setRequestedRoleName(request.getRoleName());
        joinRequest.setMetadata(request.getMetadata());

        if (request.getDepartmentId() != null) {
            Department department = departmentRepository.findByIdAndHospital(request.getDepartmentId(), hospital)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Requested department does not exist in this hospital."));
            joinRequest.setDepartment(department);
            joinRequest.setConsulationFee(request.getConsulationFee());
        }

        if (request.getLabId() != null) {
            Laboratory lab = laboratoryRepository.findByIdAndHospital(request.getLabId(), hospital)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Requested laboratory does not exist in this hospital."));
            joinRequest.setLab(lab);
        }

        if (request.getPharmacyId() != null) {
            Pharmacy pharmacy = pharmacyRepository
                    .findByIdAndHospitalAndActiveTrue(request.getPharmacyId(), hospital)
                    .orElseThrow(
                            () -> new ResourceNotFoundException("Requested pharmacy does not exist in this hospital."));
            joinRequest.setPharmacy(pharmacy);
        }

        joinRequest.setIdentity(null);
        hospitalJoinRequestRepository.save(joinRequest);

        Users admin = userRepository.findHospitalAdmin(hospital.getId()).orElse(null);

        Users superAdmin = userRepository.findSuperAdmin()
                .orElseThrow(() -> new ResourceNotFoundException("Super Admin not found."));

        if (request.getRoleName().equals("ROLE_HOSPITAL_ADMIN")) {
            CreateNotificationDto notifcation = new CreateNotificationDto(
                    superAdmin.getId(),
                    "HOSPITAL_JOIN_REQUEST",
                    "User: " + joinRequest.getUser().getEmail() + " requested to join your hospital as "
                            + joinRequest.getRequestedRoleName());
            notificationService.createNotification(notifcation);

        } else if (admin != null) {
            CreateNotificationDto notifcation = new CreateNotificationDto(
                    admin.getId(),
                    "HOSPITAL_JOIN_REQUEST",
                    "User: " + joinRequest.getUser().getEmail() + " requested to join your hospital as "
                            + joinRequest.getRequestedRoleName());
            notificationService.createNotification(notifcation);
        }
        System.out.println("Request saved to database successfully.");

        return joinRequest.getId();
    }

    @Auditable(action = "HOSPITAL_JOIN_REQUEST_APPROVED", entityType = "HOSPITAL", entityId = "#requestId")
    public HospitalJoinResponseDto joinHospital(UUID requestId) {

        HospitalJoinRequest pendingRequest = hospitalJoinRequestRepository
                .findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("No such request exists."));

        Users currentUser = userService.fetchCurrentUser();
        if (currentUser == null) {
            throw new ResourceNotFoundException("No authenticated user found.");
        }

        boolean isSuperAdmin = false;

        if (currentUser.getIdentities().stream().anyMatch(
                identity -> identity.getRole().getName().equals("SUPER_ADMIN"))) {
            isSuperAdmin = true;
        }

        if (!(isSuperAdmin && pendingRequest.getRequestedRoleName().equals("ROLE_HOSPITAL_ADMIN")
                || (!isSuperAdmin && !pendingRequest.getRequestedRoleName().equals("ROLE_HOSPITAL_ADMIN")))) {
            throw new UnauthorizedActionException("Action not allowed.");
        }

        if (!HospitalJoinRequestStatus.PENDING.equals(pendingRequest.getStatus())) {
            throw new IllegalStateException(
                    "This request has already been processed. Current status: " + pendingRequest.getStatus());
        }

        Hospital hospital = pendingRequest.getHospital();
        if (hospital.getStatus() != HospitalStatus.ACTIVE) {
            throw new IllegalStateException("Cannot onboard user. Target hospital is currently inactive.");
        }

        Role role = roleRepository.findByNameAndHospitalAndActiveTrue(pendingRequest.getRequestedRoleName(), hospital)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "The requested role '" + pendingRequest.getRequestedRoleName()
                                + "' is not configured for this hospital."));

        HospitalUsersIdentity savedIdentity;

        HospitalUsersIdentity existing = hospitalJoinRepository
                .findByUserAndHospitalAndRole(pendingRequest.getUser(), hospital, role).orElse(null);

        if (existing != null) {
            System.out.println(role.getName());

            if (role.getName().equals("ROLE_DOCTOR")) {

                if (pendingRequest.getDepartment() != null && pendingRequest.getConsulationFee() != null) {
                    existing.getDepartmentConsultationFee().put(pendingRequest.getDepartment(),
                            pendingRequest.getConsulationFee());
                } else {
                    throw new RequiredIdentifierMissingException(
                            "Department and Consultation Fee can't be null for doctor.");
                }

                UserProfile profile = userProfileRepository.findByUser(pendingRequest.getUser()).orElse(null);
                if (profile != null) {
                    profile.setMetadata(pendingRequest.getMetadata());
                }
                userProfileRepository.save(profile);

            } else if (role.getName().equals("ROLE_PHARMACY_MANAGER") || role.getName().equals("ROLE_PHARMACY_STAFF")) {
                if (pendingRequest.getPharmacy() != null) {
                    existing.getPharmacies().add(pendingRequest.getPharmacy());
                } else {
                    throw new RequiredIdentifierMissingException("Pharmacy can't be null.");
                }

                UserProfile profile = userProfileRepository.findByUser(pendingRequest.getUser()).orElse(null);
                if (profile != null) {
                    profile.setMetadata(pendingRequest.getMetadata());
                }
                userProfileRepository.save(profile);


            } else if (role.getName().equals("ROLE_LAB_STAFF")) {
                if (pendingRequest.getLab() != null) {
                    existing.getLabs().add(pendingRequest.getLab());
                } else {
                    throw new RequiredIdentifierMissingException("Laboratory can't be null for Lab Staff.");
                }
            } else {
                throw new DuplicateResourceException("You already have this role in this hospital");
            }
            savedIdentity = hospitalJoinRepository.save(existing);

        } else {
            HospitalUsersIdentity identity = new HospitalUsersIdentity();
            identity.setHospital(hospital);
            identity.setUser(pendingRequest.getUser());
            identity.setRole(role);
            if (pendingRequest.getDepartment() != null && pendingRequest.getConsulationFee() != null) {
                identity.getDepartmentConsultationFee().put(pendingRequest.getDepartment(),
                        pendingRequest.getConsulationFee());
            }
            if (pendingRequest.getLab() != null)
                identity.getLabs().add((pendingRequest.getLab()));
            if (pendingRequest.getPharmacy() != null)
                identity.getPharmacies().add((pendingRequest.getPharmacy()));
            UserProfile profile = userProfileRepository.findByUser(pendingRequest.getUser()).orElse(null);
                if (profile != null) {
                    profile.setMetadata(pendingRequest.getMetadata());
                }
                userProfileRepository.save(profile);

            savedIdentity = hospitalJoinRepository.save(identity);
        }

        pendingRequest.setStatus(HospitalJoinRequestStatus.APPROVED);
        pendingRequest.setIdentity(savedIdentity);
        hospitalJoinRequestRepository.save(pendingRequest);

        CreateNotificationDto notifcation = new CreateNotificationDto(
                pendingRequest.getUser().getId(),
                "HOSPITAL_JOIN_REQUEST_APPROVED",
                "Your request to join " + hospital.getName() + " is approved. You're now part of hospital as "
                        + role.getName());
        notificationService.createNotification(notifcation);

        return new HospitalJoinResponseDto(
                savedIdentity.getId(),
                hospital.getName(),
                role.getName(),
                "Join request approved successfully. User is now part of hospital.");
    }

    @Auditable(action = "HOSPITAL_JOIN_REQUEST_REJECTED", entityType = "HOSPITAL", entityId = "#requestId")
    public String rejectJoinRequest(UUID requestId) {

        HospitalJoinRequest pendingRequest = hospitalJoinRequestRepository
                .findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("No such request exists."));

        if (!HospitalJoinRequestStatus.PENDING.equals(pendingRequest.getStatus())) {
            throw new IllegalStateException(
                    "This request has already been processed. Current status: " + pendingRequest.getStatus());
        }

        pendingRequest.setStatus(HospitalJoinRequestStatus.REJECTED);

        hospitalJoinRequestRepository.save(pendingRequest);

        CreateNotificationDto notifcation = new CreateNotificationDto(
                pendingRequest.getUser().getId(),
                "HOSPITAL_JOIN_REQUEST_REJECTED",
                "Your request to join " + pendingRequest.getHospital().getName()
                        + " is rejected. Please contact hospital admin for further details.");
        notificationService.createNotification(notifcation);

        return "Successfully rejected the join request: " + requestId;
    }

    public List<HospitalJoinRequestViewDto> viewRequests(HospitalJoinRequestStatus status, UUID hospitalId) {

        Users currentUser = userService.fetchCurrentUser();
        if (currentUser == null) {
            throw new ResourceNotFoundException("No authenticated user found.");
        }

        boolean filterByHospital = false;

        if (currentUser.getIdentities().stream().anyMatch(
                identity -> !identity.getRole().getName().equals("SUPER_ADMIN"))) {
            filterByHospital = true;
        }

        if (status != null) {

            List<HospitalJoinRequest> requests = new ArrayList<>();

            if (hospitalId != null && filterByHospital) {
                Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Hospital does not exist or is currently inactive."));

                requests.addAll(
                        hospitalJoinRequestRepository.findByHospitalAndStatusHospitalAdminView(hospital, status));

            } else {
                requests.addAll(hospitalJoinRequestRepository.findByStatusSuperAdminView(status));
            }

            return requests.stream().map(request -> new HospitalJoinRequestViewDto(
                    request.getId(),
                    request.getHospital().getName(),
                    request.getRequestedRoleName(),
                    request.getUser().getEmail(),
                    userService.viewProfile(request.getUser().getId()).getFirstName() + " "
                            + userService.viewProfile(request.getUser().getId()).getLastName(),
                    userService.viewProfile(request.getUser().getId()).getPhone(),
                    Period.between(userService.viewProfile(request.getUser().getId()).getDateOfBirth(), LocalDate.now())
                            .getYears(),
                    (request.getDepartment() != null ? request.getDepartment().getName() : null),
                    request.getConsulationFee(),
                    (request.getLab() != null ? request.getLab().getName() : null),
                    (request.getPharmacy() != null ? request.getPharmacy().getName() : null),
                    request.getStatus(),
                    request.getMetadata(),
                    request.getCreatedAt())).toList();
        }

        List<HospitalJoinRequest> requests = new ArrayList<>();

        if (hospitalId != null && filterByHospital) {
            Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                    .orElseThrow(
                            () -> new ResourceNotFoundException("Hospital does not exist or is currently inactive."));

            requests.addAll(hospitalJoinRequestRepository.findByHospitalAndHospitalAdminView(hospital));

        } else {
            requests.addAll(hospitalJoinRequestRepository.findByRequestedRoleName("ROLE_HOSPITAL_ADMIN"));
        }

        return requests.stream().map(request -> new HospitalJoinRequestViewDto(
                request.getId(),
                request.getHospital().getName(),
                request.getRequestedRoleName(),
                request.getUser().getEmail(),
                userService.viewProfile(request.getUser().getId()).getFirstName() + " "
                        + userService.viewProfile(request.getUser().getId()).getLastName(),
                userService.viewProfile(request.getUser().getId()).getPhone(),
                Period.between(userService.viewProfile(request.getUser().getId()).getDateOfBirth(), LocalDate.now())
                        .getYears(),
                (request.getDepartment() != null ? request.getDepartment().getName() : null),
                request.getConsulationFee(),
                (request.getLab() != null ? request.getLab().getName() : null),
                (request.getPharmacy() != null ? request.getPharmacy().getName() : null),
                request.getStatus(),
                request.getMetadata(),
                request.getCreatedAt())).toList();
    }

    @Transactional
    public String removeUserRole(UUID identityId) {
        HospitalUsersIdentity user = hospitalJoinRepository.findById(identityId).orElseThrow(
                () -> new ResourceNotFoundException("No such identity exists."));

        HospitalJoinRequest request = hospitalJoinRequestRepository.findByIdentity(user).orElse(null);

        if (request != null) {
            request.setStatus(HospitalJoinRequestStatus.DELETED);
            request.setIdentity(null);
            hospitalJoinRequestRepository.saveAndFlush(request);
        }

        hospitalJoinRepository.deleteRoleById(identityId);

        return "Successfully removed user's hospital role";
    }

}
