package com.healthcare.backend.hospital.service;

import java.util.UUID;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;
import com.healthcare.backend.hospital.dto.HospitalJoinDto;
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
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

@Service
public class HospitalJoinService {

    private HospitalJoinRepository hospitalJoinRepository;
    private HospitalRepository hospitalRepository;
    private DepartmentRepository departmentRepository;
    private LaboratoryRepository laboratoryRepository;
    private UserRepository userRepository;
    private RoleRepository roleRepository;
    private HospitalJoinRequestRepository hospitalJoinRequestRepository;

    public HospitalJoinService(HospitalJoinRepository hospitalJoinRepository,
            HospitalRepository hospitalRepository, DepartmentRepository departmentRepository,
            LaboratoryRepository laboratoryRepository, UserRepository userRepository,
            RoleRepository roleRepository, HospitalJoinRequestRepository hospitalJoinRequestRepository) {
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.hospitalRepository = hospitalRepository;
        this.departmentRepository = departmentRepository;
        this.laboratoryRepository = laboratoryRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.hospitalJoinRequestRepository = hospitalJoinRequestRepository;
    }

    public void joinHospitalRequest(HospitalJoinDto request) {

        // Extract the currently authenticated user session
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null) {
            throw new AccessDeniedException("Unauthenticated access attempt.");
        }

        // Extract the verified email from the stateless JWT Principal
        String currentSessionUserEmail;
        if (authentication.getPrincipal() instanceof Jwt jwt) {
            currentSessionUserEmail = jwt.getSubject();
        } else {
            throw new AccessDeniedException("Invalid authentication principal type.");
        }

        // Fetch user context by their email
        Users currentUser = userRepository.findByEmailWithIdentities(currentSessionUserEmail)
                .orElseThrow(() -> new AccessDeniedException("No matching database user profile found."));

        UUID currentSessionUserId = currentUser.getId();

        // Ensure that the user profile creating the request matches the request target
        if (!currentSessionUserId.equals(request.getUserId())) {
            throw new AccessDeniedException(
                    "You cannot submit a join request for a different user account.");
        }

        if (request.getHospitalId() == null) {
            throw new IllegalArgumentException("Target hospital context is required.");
        }

        // Prevent duplicate applications
        boolean alreadyApplied = hospitalJoinRequestRepository.existsByHospitalIdAndUserIdAndStatus(
                request.getHospitalId(), currentSessionUserId, HospitalJoinRequestStatus.PENDING);
        if (alreadyApplied) {
            throw new IllegalStateException("An active application request is already pending for this hospital.");
        }

        // Validate that the target institution exists and is currently operational
        Hospital hospital = hospitalRepository.findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("Target hospital does not exist or is currently inactive."));


        Role role = roleRepository.findByNameAndHospitalAndActiveTrue(request.getRoleName(), hospital).orElse(null);
        if(role != null && 
            request.getRoleName().equalsIgnoreCase("ROLE_HOSPITAL_ADMIN") &&
            hospitalJoinRepository.existsByRoleAndHospital(role, hospital)){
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
        }

        if (request.getLabName() != null && !request.getLabName().isBlank()) {
            Laboratory lab = laboratoryRepository.findByNameAndHospital(request.getLabName(), hospital)
                    .orElseThrow(() -> new RuntimeException("Requested laboratory does not exist in this hospital."));
            joinRequest.setLab(lab);
        }

        hospitalJoinRequestRepository.save(joinRequest);
        System.out.println(">>> [SUCCESS] Request saved to database successfully.");
    }

    public HospitalJoinResponseDto joinHospital(UUID requestId) {

        HospitalJoinRequest pendingRequest = hospitalJoinRequestRepository
                .findById(requestId)
                .orElseThrow(() -> new RuntimeException("No such request exists."));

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
        identity.setDepartment(pendingRequest.getDepartment());
        identity.setLab(pendingRequest.getLab());
        
        HospitalUsersIdentity savedIdentity = hospitalJoinRepository.save(identity);
        
        pendingRequest.setStatus(HospitalJoinRequestStatus.APPROVED);
        hospitalJoinRequestRepository.save(pendingRequest);

        return new HospitalJoinResponseDto(
                savedIdentity.getId(),
                hospital.getName(),
                role.getName(),
                "Join request approved successfully. User is now part of hospital.");
    }

    public String rejectJoinRequest(UUID requestId){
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

}
