package com.healthcare.backend.auth.service;

import com.healthcare.backend.rolepermission.entity.RolePermission;
import com.healthcare.backend.rolepermission.repository.RolePermissionRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

import java.util.List;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Component;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;
import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalJoinRequestRepository;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;

@Component("hospitalSecurity")
public class AuthSecurityEvaluator {

    private final RolePermissionRepository rolePermissionRepository;
    private HospitalJoinRequestRepository hospitalJoinRequestRepository;
    private DepartmentRepository departmentRepository;
    private LaboratoryRepository laboratoryRepository;
    private RoleRepository roleRepository;
    private UserRepository userRepository;
    private HospitalJoinRepository hospitalJoinRepository;
    private AppointmentRepository appointmentRepository;

    public AuthSecurityEvaluator(
            HospitalJoinRequestRepository hospitalJoinRequestRepository,
            RolePermissionRepository rolePermissionRepository,
            DepartmentRepository departmentRepository,
            LaboratoryRepository laboratoryRepository,
            RoleRepository roleRepository,
            UserRepository userRepository,
            HospitalJoinRepository hospitalJoinRepository,
            AppointmentRepository appointmentRepository) {
        this.hospitalJoinRequestRepository = hospitalJoinRequestRepository;
        this.rolePermissionRepository = rolePermissionRepository;
        this.departmentRepository = departmentRepository;
        this.laboratoryRepository = laboratoryRepository;
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.appointmentRepository = appointmentRepository;
    }

    // check if the logged-in user has targetPermission within the hospital with
    // hospitalId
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
        HospitalJoinRequest joinRequest = hospitalJoinRequestRepository.findById(requestId)
                .orElse(null);
        if (joinRequest == null || joinRequest.getHospital() == null) {
            return false;
        }
        // Extract the target hospital ID string
        String targetHospitalId = joinRequest.getHospital().getId().toString();

        // Checking permission
        return hasHospitalPermission(targetHospitalId, "APPROVE_HOSPITAL_JOIN_REQUEST");
    }

    public boolean canDeactivateDept(String deptName) {

        Department department = departmentRepository.findByNameAndActiveTrue(deptName)
                .orElse(null);
        if (department == null || department.getHospital() == null) {
            return false;
        }
        String targetHospitalId = department.getHospital().getId().toString();

        return hasHospitalPermission(targetHospitalId, "DEACTIVATE_DEPARTMENT");
    }

    public boolean canDeactivateLab(String labName) {

        Laboratory lab = laboratoryRepository.findByNameAndActiveTrue(labName)
                .orElse(null);
        if (lab == null || lab.getHospital() == null) {
            return false;
        }
        String targetHospitalId = lab.getHospital().getId().toString();

        return hasHospitalPermission(targetHospitalId, "DEACTIVATE_LABORATORY");
    }

    public boolean hasRolePermission(UUID roleId, String targetPermission) {

        Role role = roleRepository.findById(roleId).orElse(null);

        if (role == null || role.getHospital() == null) {
            return false;
        }

        String targetHospitalId = role.getHospital().getId().toString();
        return hasHospitalPermission(targetHospitalId, targetPermission);
    }

    public boolean canDeleteRolePermission(UUID rpId) {
        RolePermission rp = rolePermissionRepository.findById(rpId).orElse(null);
        if (rp == null || rp.getRole() == null) {
            return false;
        }

        return hasRolePermission(
                rp.getRole().getId(),
                "DELETE_ROLE_PERMISSION");
    }

    public boolean hasProfilePermission(UUID userId, String targetPermission) {

        Users requestingUser = userRepository.findByIdAndEnabledTrue(userId).orElse(null);
        if (requestingUser == null) {
            return false;
        }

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
            Users user = userRepository.findByEmailWithIdentities(userEmail).orElse(null);

            if (user == null) {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();

            if (identities == null || identities.isEmpty()) {
                return false;
            }
            if (user.getId().equals(requestingUser.getId())) {

                return identities.stream().anyMatch(
                        identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                                permission -> permission.getPermission().getName().equalsIgnoreCase(targetPermission)));

            } else {
                return false;
            }

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canViewDoctorAppointments(UUID doctorId, String targetPermission) {

        HospitalUsersIdentity requestDoctor = hospitalJoinRepository
                .findById(doctorId)
                .orElseThrow(() -> new RuntimeException("No such doctor exists."));
        System.out.println(requestDoctor.getRole().getName());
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
            Users user = userRepository.findByEmailWithIdentities(userEmail).orElse(null);

            if (user == null) {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();

            if (identities == null || identities.isEmpty()) {
                return false;
            }

            System.out.println(user.getId().equals(requestDoctor.getUser().getId()));
            
            return identities.stream().anyMatch(
                        identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                                permission -> ((user.getId().equals(requestDoctor.getUser().getId()) && 
                                        permission.getRole().getName().equals("ROLE_DOCTOR")) ||
                                        (permission.getRole().getName().equals("ROLE_RECEPTIONIST") &&
                                            hasHospitalPermission(permission.getRole().getHospital().getId().toString(), targetPermission)))));

    
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canEditDoctorAppointments(UUID appointmentId, String targetPermission){
        Appointment appointment = appointmentRepository
                                    .findByIdNotCancelled(appointmentId)
                                    .orElseThrow();
        
        String hospitalId = appointment.getHospital().getId().toString();

        return hasHospitalPermission(hospitalId, targetPermission);
    } 
}
