package com.healthcare.backend.auth.service;

import com.healthcare.backend.rolepermission.repository.RolePermissionRepository;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.repository.HospitalJoinRequestRepository;

@Component("hospitalSecurity")
public class AuthSecurityEvaluator {

    private final RolePermissionRepository rolePermissionRepository;
    private HospitalJoinRequestRepository hospitalJoinRequestRepository;

    public AuthSecurityEvaluator(
            HospitalJoinRequestRepository hospitalJoinRequestRepository,
            RolePermissionRepository rolePermissionRepository) {
        this.hospitalJoinRequestRepository = hospitalJoinRequestRepository;
        this.rolePermissionRepository = rolePermissionRepository;
    }

    // check if the logged-in user has targetPermission within the hospital with hospitalId
    public boolean hasHospitalPermission(String hospitalId, String targetPermission) {
        Authentication authentication = SecurityContextHolder
                .getContext().getAuthentication();

        if (authentication == null) {
            return false;
        }

        // Extract the verified user's email out of the JWT Principal wrapper
        String userEmail;
        if (authentication.getPrincipal() instanceof Jwt jwt) {
            userEmail = jwt.getSubject();
        } else {
            return false;
        }

        try {
            UUID targetHospitalId = UUID.fromString(hospitalId);

            return rolePermissionRepository.hasHospitalPermission(
                    userEmail, targetHospitalId, targetPermission);

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    // check if current user can approve hospital join requests
    public boolean canAdminApproveRequest(UUID requestId) {

        // Fetch request entry
        HospitalJoinRequest joinRequest = hospitalJoinRequestRepository.findById(requestId).orElse(null);

        if (joinRequest == null || joinRequest.getHospital() == null) {
            return false;
        }

        // Extract the target hospital ID string
        String targetHospitalId = joinRequest.getHospital().getId().toString();

        // Checking permission
        return hasHospitalPermission(targetHospitalId, "APPROVE_HOSPITAL_JOIN_REQUEST");
    }

}
