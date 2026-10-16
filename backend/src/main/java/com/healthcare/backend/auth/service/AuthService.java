package com.healthcare.backend.auth.service;

import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;

import com.healthcare.backend.rolepermission.repository.RolePermissionRepository;
import com.healthcare.backend.user.repository.UserProfileRepository;
import com.healthcare.backend.user.repository.UserRepository;
import com.healthcare.backend.user.service.UserService;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auth.dto.LoginResponseDto;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.rolepermission.entity.RolePermission;
import com.healthcare.backend.user.entity.UserProfile;
import com.healthcare.backend.user.entity.Users;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final HospitalJoinRepository hospitalJoinRepository;
    private final UserService userService;

    AuthService(UserService userService, HospitalJoinRepository hospitalJoinRepository,
            RolePermissionRepository rolePermissionRepository, UserProfileRepository userProfileRepository,
            UserRepository userRepository) {
        this.userService = userService;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.rolePermissionRepository = rolePermissionRepository;
        this.userProfileRepository = userProfileRepository;
        this.userRepository = userRepository;
    }

    public LoginResponseDto getUserDetails() {
        Users user = userService.fetchCurrentUser();
        Users superAdmin = userRepository.findSuperAdmin()
                .orElseThrow(() -> new ResourceNotFoundException("Super Admin not found."));

        if (user.getId().equals(superAdmin.getId())) {
            Set<String> permissions = Set.of(
                    "VIEW_ADMIN_STATS",
                    "APPROVE_AND_ADD_HOSPITAL",
                    "UPDATE_HOSPITAL",
                    "DEACTIVATE_HOSPITAL",
                    "VIEW_HOSPITALS",
                    "VIEW_NEW_HOSPITAL_REQUESTS");
            UUID GLOBAL_SYSTEM_ID = UUID.fromString("00000000-0000-0000-0000-000000000000");
            Map<UUID, List<String>> roleMap = Map.of(GLOBAL_SYSTEM_ID, List.of("SUPER_ADMIN"));

            return new LoginResponseDto(
                    user.getId(),
                    user.getEmail(),
                    null,
                    null,
                    roleMap,
                    permissions);
        }

        UserProfile userProfile = userProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("No profile exists for this user."));

        List<HospitalUsersIdentity> identities = hospitalJoinRepository.findByUser(user);
        Map<UUID, List<String>> userHospitalRoles = new HashMap<>();
        Set<String> userPermissions = new HashSet<>();

        for (HospitalUsersIdentity identity : identities) {
            UUID hospitalId = identity.getHospital().getId();
            String roleName = identity.getRole().getName();

            userHospitalRoles.computeIfAbsent(hospitalId, k -> new ArrayList<>()).add(roleName);

            List<RolePermission> permissions = rolePermissionRepository.findByRole(identity.getRole());
            for (RolePermission rp : permissions) {
                userPermissions.add(rp.getPermission().getName());
            }
        }

        return new LoginResponseDto(
                user.getId(),
                user.getEmail(),
                userProfile.getFirstName(),
                userProfile.getLastName(),
                userHospitalRoles,
                userPermissions);
    }
}
