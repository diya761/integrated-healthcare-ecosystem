package com.healthcare.backend.auth.service;

import com.healthcare.backend.laboratory.repository.LabTestRepository;
import com.healthcare.backend.pharmacy.repository.PharmacyInventoryItemRepository;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;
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
import com.healthcare.backend.laboratory.entity.LabTest;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;
import com.healthcare.backend.laborder.entity.LabOrder;
import com.healthcare.backend.laborder.entity.LabOrderItem;
import com.healthcare.backend.laborder.repository.LabOrderItemRepository;
import com.healthcare.backend.laborder.repository.LabOrderRepository;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;

@Component("hospitalSecurity")
public class AuthSecurityEvaluator {

    private final PharmacyInventoryItemRepository pharmacyInventoryItemRepository;
    private final PharmacyRepository pharmacyRepository;
    private final LabTestRepository labTestRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private HospitalJoinRequestRepository hospitalJoinRequestRepository;
    private DepartmentRepository departmentRepository;
    private LaboratoryRepository laboratoryRepository;
    private RoleRepository roleRepository;
    private UserRepository userRepository;
    private HospitalJoinRepository hospitalJoinRepository;
    private AppointmentRepository appointmentRepository;
    private LabOrderRepository labOrderRepository;
    private LabOrderItemRepository labOrderItemRepository;

    public AuthSecurityEvaluator(
            HospitalJoinRequestRepository hospitalJoinRequestRepository,
            RolePermissionRepository rolePermissionRepository,
            DepartmentRepository departmentRepository,
            LaboratoryRepository laboratoryRepository,
            RoleRepository roleRepository,
            UserRepository userRepository,
            HospitalJoinRepository hospitalJoinRepository,
            AppointmentRepository appointmentRepository,
            LabOrderRepository labOrderRepository,
            LabOrderItemRepository labOrderItemRepository,
            LabTestRepository labTestRepository, PharmacyRepository pharmacyRepository,
            PharmacyInventoryItemRepository pharmacyInventoryItemRepository) {
        this.hospitalJoinRequestRepository = hospitalJoinRequestRepository;
        this.rolePermissionRepository = rolePermissionRepository;
        this.departmentRepository = departmentRepository;
        this.laboratoryRepository = laboratoryRepository;
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.appointmentRepository = appointmentRepository;
        this.labOrderRepository = labOrderRepository;
        this.labOrderItemRepository = labOrderItemRepository;
        this.labTestRepository = labTestRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.pharmacyInventoryItemRepository = pharmacyInventoryItemRepository;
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

            System.out.println(user.getId());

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
                                            hasHospitalPermission(permission.getRole().getHospital().getId().toString(),
                                                    targetPermission)))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canEditDoctorAppointments(UUID appointmentId, String targetPermission) {
        Appointment appointment = appointmentRepository
                .findByIdAndNotCancelledOrCompleted(appointmentId)
                .orElseThrow();

        String hospitalId = appointment.getHospital().getId().toString();

        return hasHospitalPermission(hospitalId, targetPermission);
    }

    public boolean canCreateEhr(UUID appointmentId) {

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

            if (appointmentId != null) {

                Appointment appointment = appointmentRepository.findByIdAndInProgress(appointmentId)
                        .orElse(null);

                if (appointment == null) {
                    System.out.println("Appointment not yet started.");
                    return false;
                }
                UUID doctorId = appointment.getDoctor().getId();
                System.out.println(appointment.getDoctor().getUser().getEmail());
                String appointmentHospitalId = appointment.getHospital().getId().toString();

                System.out.println(appointmentHospitalId);
                if (doctorId != null && !user.getId().equals(doctorId) &&
                        !hasHospitalPermission(appointmentHospitalId, "CREATE_EHR")) {
                    return false;
                }

            } else {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();

            if (identities == null || identities.isEmpty()) {
                return false;
            }

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> ((permission.getRole().getName().equals("ROLE_DOCTOR")))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canViewEhr(UUID patientId) {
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

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> (((user.getId().equals(patientId) &&
                                    permission.getRole().getName().equals("ROLE_PATIENT")) ||
                                    (permission.getRole().getName().equals("ROLE_DOCTOR"))) &&
                                    (hasHospitalPermission(permission.getRole().getHospital().getId().toString(),
                                            "VIEW_EHR")))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canViewLabOrder(UUID labOrderId) {

        LabOrder labOrder = labOrderRepository.findById(labOrderId).orElse(null);

        if (labOrder == null)
            return false;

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

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> (((user.getId().equals(labOrder.getPatient().getUser().getId()) &&
                                    permission.getRole().getName().equals("ROLE_PATIENT")) ||
                                    (permission.getRole().getName().equals("ROLE_LAB_STAFF")) ||
                                    (labOrder.getAppointment() != null &&
                                            user.getId().equals(labOrder.getAppointment().getDoctor().getUser().getId())
                                            &&
                                            permission.getRole().getName().equals("ROLE_DOCTOR")))
                                    &&
                                    (hasHospitalPermission(labOrder.getHospital().getId().toString(),
                                            "VIEW_LAB_ORDER")))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canViewOrCancelLabOrderItem(UUID itemId, String targetPermission) {

        LabOrderItem item = labOrderItemRepository.findById(itemId).orElse(null);

        if (item == null)
            return false;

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

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> (((user.getId().equals(item.getLabOrder().getPatient().getUser().getId()) &&
                                    permission.getRole().getName().equals("ROLE_PATIENT")) ||
                                    (permission.getRole().getName().equals("ROLE_LAB_STAFF")) ||
                                    (item.getLabOrder().getAppointment() != null &&
                                            user.getId().equals(
                                                    item.getLabOrder().getAppointment().getDoctor().getUser().getId())
                                            &&
                                            permission.getRole().getName().equals("ROLE_DOCTOR")))
                                    &&
                                    (hasHospitalPermission(item.getLabOrder().getHospital().getId().toString(),
                                            targetPermission)))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canMarkInProgressAndAddLabOrderItemResults(UUID itemId, String targetPermission) {

        LabOrderItem item = labOrderItemRepository.findById(itemId).orElse(null);

        if (item == null)
            return false;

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

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> (((user.getId().equals(item.getLabStaff().getUser().getId())) &&
                                    permission.getRole().getName().equals("ROLE_LAB_STAFF") &&
                                    (hasHospitalPermission(item.getLabStaff().getHospital().getId().toString(),
                                            targetPermission))))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canAddOrRemoveLabTest(UUID id, String targetPermission) {

        if (targetPermission.equals("ADD_LAB_TEST")) {
            Laboratory lab = laboratoryRepository.findById(id).orElse(null);

            if (lab == null) {
                return false;
            }

            String labHospitalId = lab.getHospital().getId().toString();

            return hasHospitalPermission(labHospitalId, "ADD_LAB_TEST");
        }

        if (targetPermission.equals("REMOVE_LAB_TEST")) {
            LabTest test = labTestRepository.findById(id).orElse(null);
            if (test == null) {
                return false;
            }
            String testHospitalId = test.getLab().getHospital().getId().toString();
            return hasHospitalPermission(testHospitalId, "REMOVE_LAB_TEST");
        }

        return false;
    }

    public boolean hasPharmacyPermission(UUID pharmacyId, String targetPermission) {

        Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId).orElse(null);

        if (pharmacy == null)
            return false;

        String targetHospitalId = pharmacy.getHospital().getId().toString();

        return hasHospitalPermission(targetHospitalId, targetPermission);

    }

    public boolean hasPharmacyItemPermission(UUID itemId, String targetPermission) {

        PharmacyInventoryItem item = pharmacyInventoryItemRepository.findById(itemId).orElse(null);

        if (item == null)
            return false;

        String targetHospitalId = item.getPharmacyInventory().getPharmacy()
                .getHospital().getId().toString();

        return hasHospitalPermission(targetHospitalId, targetPermission);

    }

    public boolean isMedicineHead(){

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

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> ((
                                    permission.getRole().getName().equals("ROLE_MEDICINE_HEAD")))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }


        public boolean isPharmacyManager(){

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

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> ((
                                    permission.getRole().getName().equals("ROLE_PHARMACY_MANAGER")))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

}
