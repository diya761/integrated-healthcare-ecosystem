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
                    "VIEW_HOSPITAL_REQUESTS", "REJECT_HOSPITAL_REQUEST", "DEACTIVATE_HOSPITAL", "VIEW_ADMIN_STATS",
                    "VIEW_PENDING_HOSPITAL_REQUESTS", "VIEW_ALL_HOSPITAL_REQUESTS", "VIEW_HOSPITALS",
                    "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST",
                    "VIEW_INVOICE_DETAILS", "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER",
                    "VIEW_ALL_ROLE_PERMISSION", "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY",
                    "PLACE_PHARMACY_ORDER", "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                    "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                    "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                    "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER",
                    "VIEW_MY_DRAFT_ORDER", "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                    "APPROVE_AND_ADD_HOSPITAL",
                    "UPDATE_HOSPITAL",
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
