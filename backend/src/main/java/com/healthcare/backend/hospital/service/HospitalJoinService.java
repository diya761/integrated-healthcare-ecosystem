package com.healthcare.backend.hospital.service;

import com.healthcare.backend.pharmacy.repository.PharmacyRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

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
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.service.UserService;

@Service
public class HospitalJoinService {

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
            PharmacyRepository pharmacyRepository) {
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.hospitalRepository = hospitalRepository;
        this.departmentRepository = departmentRepository;
        this.laboratoryRepository = laboratoryRepository;
        this.userService = userService;
        this.roleRepository = roleRepository;
        this.hospitalJoinRequestRepository = hospitalJoinRequestRepository;
        this.pharmacyRepository = pharmacyRepository;
    }

    public void joinHospitalRequest(HospitalJoinDto request) {

        Users currentUser = userService.fetchCurrentUser();
        if(currentUser == null){
            throw new RuntimeException("No authenticated user found.");
        }

        UUID currentUserId = currentUser.getId();

        if (request.getHospitalId() == null) {
            throw new IllegalArgumentException("Target hospital context is required.");
        }

        // Prevent duplicate applications
        boolean alreadyApplied = hospitalJoinRequestRepository.existsByHospitalIdAndUserIdAndStatus(
                request.getHospitalId(), currentUserId, HospitalJoinRequestStatus.PENDING);
        if (alreadyApplied) {
            throw new IllegalStateException("An active application request is already pending for this hospital.");
        }

        // Validate that the target institution exists and is currently operational
        Hospital hospital = hospitalRepository.findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("Target hospital does not exist or is currently inactive."));

        // Ensuring only one hospital admin exists per hospital
        Role role = roleRepository.findByNameAndHospitalAndActiveTrue(request.getRoleName(), hospital).orElse(null);
        if (role != null &&
                request.getRoleName().equalsIgnoreCase("ROLE_HOSPITAL_ADMIN") &&
                hospitalJoinRepository.existsByRoleAndHospital(role, hospital)) {
            throw new IllegalArgumentException("Only one Hospital Admin can exists per hospital.");
        }

        HospitalJoinRequest joinRequest = new HospitalJoinRequest();
        joinRequest.setHospital(hospital);
        joinRequest.setUser(currentUser);
        joinRequest.setRequestedRoleName(request.getRoleName());

        if (request.getDepartmentName() != null && !request.getDepartmentName().isBlank()) {
            Department department = departmentRepository.findByNameAndHospital(request.getDepartmentName(), hospital)
                    .orElseThrow(() -> new RuntimeException("Requested department does not exist in this hospital."));
            joinRequest.setDepartment(department);
            joinRequest.setConsulationFee(request.getConsulationFee());
        }

        if (request.getLabName() != null && !request.getLabName().isBlank()) {
            Laboratory lab = laboratoryRepository.findByNameAndHospital(request.getLabName(), hospital)
                    .orElseThrow(() -> new RuntimeException("Requested laboratory does not exist in this hospital."));
            joinRequest.setLab(lab);
        }

        if (request.getPharmacyName() != null && !request.getPharmacyName().isBlank()) {
            Pharmacy pharmacy = pharmacyRepository
                    .findByNameAndHospitalAndActiveTrue(request.getPharmacyName(), hospital)
                    .orElseThrow(() -> new RuntimeException("Requested pharmacy does not exist in this hospital."));
            joinRequest.setPharmacy(pharmacy);
        }

        hospitalJoinRequestRepository.save(joinRequest);
        System.out.println("[SUCCESS] Request saved to database successfully.");
    }

    public HospitalJoinResponseDto joinHospital(UUID requestId) {

        HospitalJoinRequest pendingRequest = hospitalJoinRequestRepository
                .findById(requestId)
                .orElseThrow(() -> new RuntimeException("No such request exists."));


        Users currentUser = userService.fetchCurrentUser();
        if(currentUser == null){
            throw new RuntimeException("No authenticated user found.");
        }
        
        boolean isSuperAdmin = false;

        if (currentUser.getIdentities().stream().anyMatch(
                identity -> identity.getRole().getName().equals("SUPER_ADMIN"))) {
            isSuperAdmin = true;
        }

        if(!(isSuperAdmin && pendingRequest.getRequestedRoleName().equals("ROLE_HOSPITAL_ADMIN")
            || (!isSuperAdmin && !pendingRequest.getRequestedRoleName().equals("ROLE_HOSPITAL_ADMIN"))
        )){
            throw new RuntimeException("Action not allowed.");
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
                .orElseThrow(() -> new RuntimeException("The requested role '" + pendingRequest.getRequestedRoleName()
                        + "' is not configured for this hospital."));

        HospitalUsersIdentity identity = new HospitalUsersIdentity();
        identity.setHospital(hospital);
        identity.setUser(pendingRequest.getUser());
        identity.setRole(role);
        if (pendingRequest.getDepartment() != null)
            identity.getDepartmentConsultationFee().put(pendingRequest.getDepartment(), pendingRequest.getConsulationFee());
        if (pendingRequest.getLab() != null)
            identity.getLabs().add((pendingRequest.getLab()));
        if (pendingRequest.getPharmacy() != null)
            identity.getPharmacies().add((pendingRequest.getPharmacy()));

        HospitalUsersIdentity savedIdentity = hospitalJoinRepository.save(identity);

        pendingRequest.setStatus(HospitalJoinRequestStatus.APPROVED);
        hospitalJoinRequestRepository.save(pendingRequest);

        return new HospitalJoinResponseDto(
                savedIdentity.getId(),
                hospital.getName(),
                role.getName(),
                "Join request approved successfully. User is now part of hospital.");
    }

    public String rejectJoinRequest(UUID requestId) {
        
        HospitalJoinRequest pendingRequest = hospitalJoinRequestRepository
                .findById(requestId)
                .orElseThrow(() -> new RuntimeException("No such request exists."));

        if (!HospitalJoinRequestStatus.PENDING.equals(pendingRequest.getStatus())) {
            throw new IllegalStateException(
                    "This request has already been processed. Current status: " + pendingRequest.getStatus());
        }

        pendingRequest.setStatus(HospitalJoinRequestStatus.REJECTED);

        hospitalJoinRequestRepository.save(pendingRequest);

        return "Successfully rejected the join request: " + requestId;
    }

    public List<HospitalJoinRequestViewDto> viewRequests(HospitalJoinRequestStatus status, UUID hospitalId) {

        Users currentUser = userService.fetchCurrentUser();
        if(currentUser == null){
            throw new RuntimeException("No authenticated user found.");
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
                        .orElseThrow(() -> new RuntimeException("Hospital does not exist or is currently inactive."));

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
                    (request.getDepartment() != null ? request.getDepartment().getName() : null),
                    request.getConsulationFee(),
                    (request.getLab() != null ? request.getLab().getName() : null),
                    (request.getPharmacy() != null ? request.getPharmacy().getName() : null),
                    request.getStatus(),
                    request.getCreatedAt())).toList();
        }


        List<HospitalJoinRequest> requests = new ArrayList<>();

        if (hospitalId != null && filterByHospital) {
            Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                    .orElseThrow(() -> new RuntimeException("Hospital does not exist or is currently inactive."));

            requests.addAll(hospitalJoinRequestRepository.findByHospitalAndHospitalAdminView(hospital));

        } else {
            requests.addAll(hospitalJoinRequestRepository.findByRequestedRoleName("ROLE_HOSPITAL_ADMIN"));
        }

        return requests.stream().map(request -> new HospitalJoinRequestViewDto(
                request.getId(),
                request.getHospital().getName(),
                request.getRequestedRoleName(),
                request.getUser().getEmail(),
                (request.getDepartment() != null ? request.getDepartment().getName() : null),
                request.getConsulationFee(),
                (request.getLab() != null ? request.getLab().getName() : null),
                (request.getPharmacy() != null ? request.getPharmacy().getName() : null),
                request.getStatus(),
                request.getCreatedAt())).toList();
    }

}
