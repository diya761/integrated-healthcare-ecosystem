package com.healthcare.backend.hospital.service;

import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.user.repository.UserRepository;

import com.healthcare.backend.user.service.UserService;

import jakarta.transaction.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.hospital.dto.UpdateHospitalDto;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.dto.DoctorDetailsDto;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.dto.CreateHospitalDto;
import com.healthcare.backend.hospital.dto.FetchStats;
import com.healthcare.backend.hospital.dto.HospitalJoinDto;
import com.healthcare.backend.hospital.dto.HospitalResponseDto;
import com.healthcare.backend.hospital.dto.SuperAdminUpdateHospitalDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.entity.NewHospitalRequest;
import com.healthcare.backend.hospital.enums.AddHospitalRequestStatus;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.hospital.repository.NewHospitalRequestRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.role.service.RoleService;
import com.healthcare.backend.user.entity.Users;

@Service
public class HospitalService {

    private final UserService userService;
    private final HospitalJoinRepository hospitalJoinRepository;
    private final NewHospitalRequestRepository newHospitalRequestRepository;
    private final HospitalJoinService hospitalJoinService;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private HospitalRepository hospitalRepository;
    private RoleService roleService;

    public HospitalService(HospitalRepository hospitalRepository,
            RoleService roleService, UserRepository userRepository, NotificationService notificationService,
            HospitalJoinService hospitalJoinService,
            NewHospitalRequestRepository newHospitalRequestRepository, HospitalJoinRepository hospitalJoinRepository,
            UserService userService) {
        this.hospitalRepository = hospitalRepository;
        this.roleService = roleService;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.hospitalJoinService = hospitalJoinService;
        this.newHospitalRequestRepository = newHospitalRequestRepository;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.userService = userService;
    }

    @Auditable(action = "NEW_HOSPITAL_REQUEST_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalName")
    @Transactional
    public String createHospitalAddRequest(CreateHospitalDto request) {
        boolean hasAdminEmail = request.getAdminEmail() != null && !request.getAdminEmail().isBlank();
        if (!hasAdminEmail && request.getUserDetails() == null) {
            throw new IllegalArgumentException("Admin details are required.");
        }

        // Check if the hospital already exists
        Hospital existingHospital = hospitalRepository
                .findByEmailAndStatus(request.getHospitalEmail(), HospitalStatus.ACTIVE)
                .orElse(null);

        if (existingHospital != null) {
            throw new IllegalStateException("An active hospital with this email already exists.");
        }

        if (hasAdminEmail) {
            Users admin = userRepository.findByEmailAndEnabledTrue(request.getAdminEmail()).orElse(null);

            // Check if this user already has the ROLE_HOSPITAL_ADMIN anywhere
            if (admin != null && hospitalJoinRepository.existsByUserIdAndRoleName(admin.getId(), "ROLE_HOSPITAL_ADMIN")) {
                throw new IllegalStateException(
                        "A hospital is already registered with this account, please use another account");
            }

        }

        NewHospitalRequest newRequest = new NewHospitalRequest();
        newRequest.setHospitalName(request.getHospitalName());
        newRequest.setRegistrationNo(request.getRegistrationNo());
        newRequest.setHospitalEmail(request.getHospitalEmail());
        newRequest.setHospitalPhone(request.getHospitalPhone());
        newRequest.setAddress(request.getAddress());
        newRequest.setAdminDetails(request.getUserDetails());
        newRequest.setAdminEmail(request.getAdminEmail());

        newHospitalRequestRepository.save(newRequest);

        return "Hospital addition request sent to Super Admin";
    }

    @Auditable(action = "HOSPITAL_CREATED", entityType = "NEW_HOSPITAL_REQUEST", entityId = "#requestId")
    public Hospital approveAndAddHospital(UUID requestId) {

        NewHospitalRequest request = newHospitalRequestRepository.findById(requestId).orElseThrow(
                () -> new ResourceNotFoundException("Target request not found."));

        if (hospitalRepository.findByEmailAndStatus(request.getHospitalEmail(), HospitalStatus.ACTIVE).isPresent()) {
            throw new DuplicateResourceException("Hospital with this email already exists.");
        }

        UUID adminId = null;
        String adminEmail = "";

        if (request.getAdminDetails() != null) {

            Users user = userRepository.findByEmailAndEnabledTrue(request.getAdminDetails().getEmail())
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));

            adminId = user.getId();
            adminEmail = user.getEmail();
        }
        if (!request.getAdminEmail().equals("")) {
            Users user = userRepository.findByEmailAndEnabledTrue(request.getAdminEmail()).orElseThrow(
                    () -> new ResourceNotFoundException("User with this email not found."));

            adminId = user.getId();
            adminEmail = user.getEmail();

        }

        Hospital hospital = new Hospital(
                request.getHospitalName(),
                request.getRegistrationNo(),
                request.getHospitalPhone(),
                request.getHospitalEmail(),
                request.getAddress(),
                HospitalStatus.ACTIVE,
                adminEmail

        );

        Hospital saved = hospitalRepository.save(hospital);

        roleService.createDefaultRolesForHospital(hospital);

        HospitalJoinDto joinRequest = new HospitalJoinDto();
        joinRequest.setHospitalId(saved.getId());
        joinRequest.setRoleName("ROLE_HOSPITAL_ADMIN");
        joinRequest.setUserId(adminId);

        UUID joinRequestId = hospitalJoinService.joinHospitalRequest(joinRequest);
        hospitalJoinService.joinHospital(joinRequestId);

        request.setStatus(AddHospitalRequestStatus.APPROVED);

        return hospital;
    }

    public HospitalResponseDto findHospital(UUID hospitalId) {

        Hospital result = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        HospitalResponseDto dto = new HospitalResponseDto(
                result.getId(),
                result.getName(),
                result.getRegistrationNo(),
                result.getPhone(),
                result.getEmail(),
                result.getAdminEmail(),
                result.getAddress(),
                result.getStatus());

        return dto;
    }

    public String rejectHospitalRequest(UUID requestId) {
        NewHospitalRequest request = newHospitalRequestRepository.findById(requestId).orElseThrow(
                () -> new ResourceNotFoundException("Target request not found."));

        request.setStatus(AddHospitalRequestStatus.REJECTED);

        newHospitalRequestRepository.save(request);

        return request.getHospitalName() + "'s request rejected.";

    }

    public List<HospitalResponseDto> getAllHospital() {

        List<Hospital> hospitals = hospitalRepository.findAll();

        return hospitals.stream()
                .map(hospital -> {
                    HospitalResponseDto dto = new HospitalResponseDto();
                    dto.setId(hospital.getId());
                    dto.setName(hospital.getName());
                    dto.setRegistrationNo(hospital.getRegistrationNo());
                    dto.setPhone(hospital.getPhone());
                    dto.setHospitalEmail(hospital.getEmail());
                    dto.setAdminEmail(hospital.getAdminEmail());
                    dto.setAddress(hospital.getAddress());
                    dto.setStatus(hospital.getStatus());
                    return dto;
                })
                .toList();
    }

    public List<HospitalResponseDto> getAllActiveHospital() {

        List<Hospital> hospitals = hospitalRepository.findByStatus(HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No active hospital exists."));

        return hospitals.stream()
                .map(hospital -> {
                    HospitalResponseDto dto = new HospitalResponseDto();
                    dto.setId(hospital.getId());
                    dto.setName(hospital.getName());
                    dto.setRegistrationNo(hospital.getRegistrationNo());
                    dto.setPhone(hospital.getPhone());
                    dto.setHospitalEmail(hospital.getEmail());
                    dto.setAdminEmail(hospital.getAdminEmail());

                    dto.setAddress(hospital.getAddress());
                    dto.setStatus(hospital.getStatus());
                    return dto;
                })
                .toList();
    }

    @Auditable(action = "HOSPITAL_DETAILS_UPDATED_BY_HOSPITAL_ADMIN", entityType = "HOSPITAL", entityId = "#hospitalId")
    public void updateHospital(UUID hospitalId, UpdateHospitalDto hospital) {

        Hospital existing = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        if (hospital.getPhone() != null) {
            existing.setPhone(hospital.getPhone());
        }
        if (hospital.getAddress() != null) {
            existing.setAddress(hospital.getAddress());
        }

        hospitalRepository.save(existing);
    }

    @Auditable(action = "HOSPITAL_DETAILS_UPDATED_BY_SUPER_ADMIN", entityType = "HOSPITAL", entityId = "#hospitalId")
    public void updateHospitalBySuperAdmin(UUID hospitalId, SuperAdminUpdateHospitalDto hospital) {

        Hospital existing = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        if (hospital.getHospitalName() != null) {
            existing.setName(hospital.getHospitalName());
        }
        if (hospital.getHospitalEmail() != null) {
            existing.setEmail(hospital.getHospitalEmail());
        }
        if (hospital.getStatus() != null) {
            existing.setStatus(hospital.getStatus());
        }

        hospitalRepository.save(existing);
    }

    @Auditable(action = "HOSPITAL_DEACTIVATED", entityType = "HOSPITAL", entityId = "#hospitalId")
    public void deactivateHospital(UUID hospitalId) {
        Hospital existing = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        Users admin = userRepository.findHospitalAdmin(existing.getId()).orElse(null);

        if (admin != null) {
            CreateNotificationDto notifcation = new CreateNotificationDto(
                    admin.getId(),
                    "HOSPITAL_DEACTIVATED",
                    "Your hospital: " + existing.getName() + " has been deactivated.");
            notificationService.createNotification(notifcation);
        }

        existing.setStatus(HospitalStatus.INACTIVE);

        hospitalRepository.save(existing);
    }

    public FetchStats fetchStatsforSuperAdmin() {

        long hospitalCount = hospitalRepository.count();

        long activeHospitals = hospitalRepository.countByStatus(HospitalStatus.ACTIVE);

        long deactivatedHospitals = hospitalRepository.countByStatus(HospitalStatus.INACTIVE);

        long pendingRequests = newHospitalRequestRepository.countByStatus(AddHospitalRequestStatus.PENDING);

        return new FetchStats(
                hospitalCount,
                activeHospitals,
                pendingRequests,
                deactivatedHospitals);
    }

    public List<NewHospitalRequest> getPendingRequests() {

        return newHospitalRequestRepository.findByStatus(AddHospitalRequestStatus.PENDING);
    }

    public List<NewHospitalRequest> getAllRequests() {

        return newHospitalRequestRepository.findAll();
    }

    public List<String> getHospitalRoles(UUID hospitalId) {

        Hospital hospital = hospitalRepository.findById(hospitalId).orElseThrow(
                () -> new ResourceNotFoundException("Hospital not found"));

        return hospital.getRoles().stream().map(role -> role.getName()).toList();
    }

    public List<DoctorDetailsDto> getHospitalDoctors(UUID hospitalId) {

        List<HospitalUsersIdentity> doctors = hospitalJoinRepository.findByHospitalAndRoleName(hospitalId,
                "ROLE_DOCTOR");

        List<DoctorDetailsDto> list = new ArrayList<>();

        for (HospitalUsersIdentity doctor : doctors) {
            DoctorDetailsDto dto = new DoctorDetailsDto();
            System.out.println(doctor.getId());
            System.out.println(doctor.getRole().getName());
            dto.setDetailId(doctor.getId());
            dto.setDoctorId(doctor.getUser().getId());
            dto.setDoctorEmail(doctor.getUser().getEmail());
            System.out.println(doctor.getUser().getId());
            dto.setDoctorName(userService.viewProfile(doctor.getUser().getId()).getFirstName() + " "
                    + userService.viewProfile(doctor.getUser().getId()).getLastName());
            dto.setDoctorPhone(userService.viewProfile(doctor.getUser().getId()).getPhone());

            List<Map<String, Object>> deptFees = Optional.ofNullable(doctor.getDepartmentConsultationFee())
                    .stream()
                    .flatMap(map -> map.entrySet().stream())
                    .filter(entry -> entry != null && entry.getKey() != null
                            && entry.getValue() != null)
                    .map(entry -> {
                        Map<String, Object> item = new HashMap<>();
                        item.put("deptId", entry.getKey().getId());
                        item.put("deptName", entry.getKey().getName());
                        item.put("fee", entry.getValue());
                        return item;
                    })
                    .toList();

            dto.setDepartmentConsulationFee(deptFees);
            dto.setHospitalId(doctor.getHospital().getId());
            dto.setHospitalName(doctor.getHospital().getName());
            dto.setHospitalAddress(doctor.getHospital().getAddress());
            dto.setHospitalEmail(doctor.getHospital().getEmail());
            dto.setAdditionalInfo(userService.viewProfile(doctor.getUser().getId()).getMetadata());

            list.add(dto);
        }

        return list;
    }
}
