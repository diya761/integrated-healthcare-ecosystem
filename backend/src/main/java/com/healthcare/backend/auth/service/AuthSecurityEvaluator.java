package com.healthcare.backend.auth.service;

import java.util.UUID;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRequestRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

@Component("hospitalSecurity")
public class AuthSecurityEvaluator {

    private final UserRepository userRepository;
    private HospitalJoinRequestRepository hospitalJoinRequestRepository;

    // Inject your UserRepository to load fresh multi-tenant boundaries per request session
    public AuthSecurityEvaluator(UserRepository userRepository,
        HospitalJoinRequestRepository hospitalJoinRequestRepository
    ) {
        this.userRepository = userRepository;
        this.hospitalJoinRequestRepository = hospitalJoinRequestRepository;
    }

    public boolean hasHospitalRole(String hospitalId, String targetRole) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null) {
            return false;
        }

        // 1. Safely extract the verified user email out of the JWT Principal wrapper
        String userEmail;
        if (authentication.getPrincipal() instanceof Jwt jwt) {
            userEmail = jwt.getSubject(); // Fetches authentication.getName() from token sub claim
        } else {
            return false; // Rejects alternative unmapped token types
        }

        try {
            UUID targetHospitalId = UUID.fromString(hospitalId);
            
            // 2. Fetch fresh multi-tenant staff identities directly from the database query
            Users user = userRepository.findByEmailWithIdentities(userEmail).orElse(null);
            if (user == null) {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();
            if (identities == null || identities.isEmpty()) {
                return false;
            }

            // 3. Evaluate the matching scope rules
            return identities.stream().anyMatch(identity -> 
                    identity.getRole() != null &&
                    identity.getRole().getName().equalsIgnoreCase(targetRole) &&
                    identity.getHospital() != null &&
                    identity.getHospital().getId().equals(targetHospitalId)
            );

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canAdminApproveRequest(UUID requestId) {
    // 1. Resolve which hospital this request actually targets
    HospitalJoinRequest joinRequest = hospitalJoinRequestRepository.findById(requestId).orElse(null);
    if (joinRequest == null || joinRequest.getHospital() == null) {
        return false; // Blocks invalid or non-existent requests
    }

    // 2. Extract the target hospital ID string
    String targetHospitalId = joinRequest.getHospital().getId().toString();

    // 3. Delegate to your existing working token matching engine method!
    return this.hasHospitalRole(targetHospitalId, "HOSPITAL_ADMIN");
}

}
