package com.healthcare.backend.role.service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.rolepermission.dto.PermissionSetRequestDto;
import com.healthcare.backend.rolepermission.entity.Permission;
import com.healthcare.backend.rolepermission.entity.RolePermission;
import com.healthcare.backend.rolepermission.repository.PermissionRepository;
import com.healthcare.backend.rolepermission.service.RolePermissionService;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.role.dto.AddRoleDto;
import com.healthcare.backend.role.dto.RoleResponseDto;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;

@Service
public class RoleService {

    private final RolePermissionService rolePermissionService;
    private final HospitalRepository hospitalRepository;
    private RoleRepository roleRepository;
    private PermissionRepository permissionRepository;

    public RoleService(RoleRepository roleRepository,
            HospitalRepository hospitalRepository,
            RolePermissionService rolePermissionService,
            PermissionRepository permissionRepository) {
        this.roleRepository = roleRepository;
        this.hospitalRepository = hospitalRepository;
        this.rolePermissionService = rolePermissionService;
        this.permissionRepository = permissionRepository;
    }

    @Auditable (
                action = "ROLE_CREATED",
                entityType = "HOSPITAL",
                entityId = "#request.hospitalId"
    )
    public RoleResponseDto createRole(AddRoleDto request) {

        Hospital hospital = hospitalRepository
                .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No such active hospital exists."));

        if (roleRepository.findByNameAndHospitalAndActiveTrue(request.getName(), hospital).isPresent()) {
            throw new DuplicateResourceException("Duplicate role cannot be created.");
        }

        Role role = new Role();
        role.setName(request.getName());

        RoleResponseDto roleResponseDto = new RoleResponseDto();
        roleResponseDto.setId(role.getId());
        roleResponseDto.setName(role.getName());

        if (request.getHospitalId() != null) {
            role.setHospital(hospitalRepository
                    .findById(request.getHospitalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hospital doesn't exist.")));

            roleResponseDto.setHospitalId(role.getHospital().getId());
            roleResponseDto.setHospitalName(role.getHospital().getName());
        }
        roleRepository.save(role);
        roleResponseDto.setId(role.getId());

        return roleResponseDto;
    }

    public List<String> viewPermissions(UUID id) {
        Role role = roleRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("No such active role exists."));

        List<RolePermission> permissions = role.getRolePermissions();

        return permissions.stream()
                .map(permission -> permission.getPermission().getName())
                .toList();
    }

    @Auditable (
                action = "ROLE_DEACTIVATED",
                entityType = "ROLE",
                entityId = "#roleId"
    )
    public void deactivateRole(UUID roleId) {
        Role role = roleRepository.findByIdAndActiveTrue(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("No such active role exists."));

        role.setActive(false);
        roleRepository.save(role);
    }

    @Auditable (
                action = "HOSPITAL_DEFAULT_ROLES_CREATED",
                entityType = "HOSPITAL",
                entityId = "#hospital.id"
    )
    public void createDefaultRolesForHospital(Hospital hospital) {
        // Add role HospitalAdmin and its permissions to every hospital when created
        Role roleAdmin = new Role();
        roleAdmin.setName("ROLE_HOSPITAL_ADMIN");
        roleAdmin.setHospital(hospital);

        roleRepository.save(roleAdmin);

        List<String> adminPermissions = new ArrayList<>(List.of(
                "APPROVE_HOSPITAL_JOIN_REQUEST", "UPDATE_HOSPITAL_DETAILS",
                "SET_ROLE_PERMISSIONS", "CREATE_DEPARTMENT", "DEACTIVATE_DEPARTMENT",
                "CREATE_LABORATORY", "DEACTIVATE_LABORATORY", "DEACTIVATE_ROLE",
                "VIEW_PERMISSIONS_OF_A_ROLE", "SET_ROLE_PERMISSION", "DELETE_ROLE_PERMISSION",
                "VIEW_ROLES_PERMISSIONS", "VIEW_ALL_USERS", "ADD_ROLE", "ADD_LAB_TEST",
                "REMOVE_LAB_TEST", "EDIT_LAB_TEST", "ADD_PHARMACY", "UPDATE_PHARMACY",
                "DEACTIVATE_PHARMACY", "ACTIVATE_PHARMACY", "VIEW_JOIN_REQUESTS", "VIEW_HOSPITAL_INVOICES",
                "VIEW_HOSPITAL_INVOICES", "VIEW_PATIENT_INVOICES", "APPROVE_LEAVE", "REJECT_LEAVE",
                "VIEW_ALL_HOSPITAL_LEAVES", "REMOVE_USER_HOSPITAL_ROLE", "VIEW_PHARMACY_INVENTORY"));

        UUID permissionId = null;

        for (String permission : adminPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }

            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    roleAdmin.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }

        // Add role Patient to every hospital when created
        Role rolePatient = new Role();
        rolePatient.setName("ROLE_PATIENT");
        rolePatient.setHospital(hospital);
        roleRepository.save(rolePatient);
        List<String> patientPermissions = new ArrayList<>(List.of(
                "VIEW_PROFILE", "UPDATE_PROFILE", "DEACTIVATE_USER", "BOOK_APPOINTMENTS",
                "CANCEL_DOCTOR_APPOINTMENTS", "CANCEL_LAB_ORDER_ITEM", "VIEW_APPOINTMENT",
                "VIEW_LAB_ORDER_ITEM", "VIEW_LAB_ORDER", "VIEW_EHR",
                "VIEW_PRESCRIPTION", "VIEW_PRESCRIPTION_ITEM", "VIEW_PATIENT_INVOICES",
                "VIEW_PATIENT_PHARMACY_ORDER", "VIEW_PATIENT_INVOICES", "CANCEL_PHARMACY_ORDER"));

        for (String permission : patientPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }
            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    rolePatient.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }

        // Add role Doctor to every hospital when created
        Role roleDoctor = new Role();
        roleDoctor.setName("ROLE_DOCTOR");
        roleDoctor.setHospital(hospital);

        roleRepository.save(roleDoctor);
        List<String> doctorPermissions = new ArrayList<>(List.of(
                "VIEW_PROFILE", "UPDATE_PROFILE", "DEACTIVATE_USER", "VIEW_DOCTOR_APPOINTMENTS",
                "RESCHEDULE_DOCTOR_APPOINTMENTS", "CHANGE_STATUS_DOCTOR_APPOINTMENTS",
                "CANCEL_LAB_ORDER_ITEM", "REMOVE_LAB_ORDER_ITEM", "VIEW_LAB_ORDER_ITEM", "CREATE_LAB_ORDER",
                "VIEW_LAB_ORDER", "CREATE_EHR", "VIEW_EHR", "UPDATE_LAB_ORDER_ADD_ITEM",
                "ADD_PRESCRIPTION", "ADD_PRESCRIPTION_ITEM", "EDIT_PRESCRIPTION_ITEM",
                "REMOVE_PRESRIPTION_ITEM", "VIEW_PRESCRIPTION", "VIEW_PRESCRIPTION_ITEM",
                "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE",
                "START_CONSULTATION", "VIEW_APPOINTMENT", "VIEW_PATIENT_QUEUE"));

        for (String permission : doctorPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }
            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    roleDoctor.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }

        // Add role Receptionist to every hospital when created
        Role roleReceptionist = new Role();
        roleReceptionist.setName("ROLE_RECEPTIONIST");
        roleReceptionist.setHospital(hospital);

        roleRepository.save(roleReceptionist);
        List<String> receptionistPermissions = new ArrayList<>(List.of(
                "VIEW_PROFILE", "UPDATE_PROFILE", "DEACTIVATE_USER", "VIEW_DOCTOR_APPOINTMENTS",
                "VIEW_HOSPITAL_APPOINTMENTS", "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE",
                "RESCHEDULE_DOCTOR_APPOINTMENTS", "CHANGE_STATUS_DOCTOR_APPOINTMENTS", "VIEW_APPOINTMENT"));

        for (String permission : receptionistPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }
            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    roleReceptionist.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }

        // Add role LabStaff to every hospital when created
        Role roleLabStaff = new Role();
        roleLabStaff.setName("ROLE_LAB_STAFF");
        roleLabStaff.setHospital(hospital);

        roleRepository.save(roleLabStaff);
        List<String> labStaffPermissions = new ArrayList<>(List.of(
                "VIEW_PROFILE", "UPDATE_PROFILE", "DEACTIVATE_USER", "CREATE_LAB_ORDER", "VIEW_LAB_ORDER",
                "VIEW_ALL_LAB_ORDERS", "VIEW_LAB_ORDER_ITEM", "MARK_IN_PROGRESS_LAB_ORDER",
                "CANCEL_LAB_ORDER_ITEM", "ADD_LAB_ORDER_ITEM_RESULTS", "UPDATE_LAB_ORDER_ADD_ITEM",
                "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE"));

        for (String permission : labStaffPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }
            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    roleLabStaff.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }

        // Add role MedicineHead to every hospital when created
        Role roleMedicineHead = new Role();
        roleMedicineHead.setName("ROLE_MEDICINE_HEAD");
        roleMedicineHead.setHospital(hospital);

        roleRepository.save(roleMedicineHead);

        List<String> medicineHeadPermissions = new ArrayList<>(List.of(
                "VIEW_PROFILE", "UPDATE_PROFILE", "DEACTIVATE_USER", "MANAGE_MEDICINES", "ADD_MEDICINE", "EDIT_MEDICINE", "DELETE_MEDICINE"));

        for (String permission : medicineHeadPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }
            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    roleMedicineHead.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }

        // Add role PharmacyManager to every hospital when created
        Role rolePharmacyManager = new Role();
        rolePharmacyManager.setName("ROLE_PHARMACY_MANAGER");
        rolePharmacyManager.setHospital(hospital);

        roleRepository.save(rolePharmacyManager);
        List<String> pharmacyManagerPermissions = new ArrayList<>(List.of(
                "VIEW_PROFILE", "UPDATE_PROFILE", "DEACTIVATE_USER",
                "UPDATE_PHARMACY", "ADD_PHARMACY_INVENTORY_ITEM",
                "REMOVE_PHARMACY_INVENTORY_ITEM", "EDIT_PHARMACY_INVENTORY_ITEM",
                "RESTOCK_PHARMACY_INVENTORY_ITEM", "VIEW_PHARMACY_INVENTORY",
                "VIEW_PRESCRIPTION", "VIEW_PRESCRIPTION_ITEM", "CREATE_PHARMACY_ORDER",
                "VIEW_PATIENT_PHARMACY_ORDER", "VIEW_ALL_PHARMACY_ORDER", "ADD_PHARMACY_ORDER_ITEM",
                "EDIT_PHARMACY_ORDER_ITEM", "REMOVE_PHARMACY_ORDER_ITEM", "CANCEL_PHARMACY_ORDER",
                "COMPLETE_PHARMACY_ORDER", "GENERATE_PHARMACY_INVOICE", "APPLY_FOR_LEAVE",
                "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE"));

        for (String permission : pharmacyManagerPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }
            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    rolePharmacyManager.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }

        // Add role PharmacyStaff to every hospital when created
        Role rolePharmacyStaff = new Role();
        rolePharmacyStaff.setName("ROLE_PHARMACY_STAFF");
        rolePharmacyStaff.setHospital(hospital);

        roleRepository.save(rolePharmacyStaff);
        List<String> pharmacyStaffPermissions = new ArrayList<>(List.of(
                "VIEW_PROFILE", "UPDATE_PROFILE", "DEACTIVATE_USER",
                "RESTOCK_PHARMACY_INVENTORY_ITEM", "VIEW_PHARMACY_INVENTORY",
                "VIEW_PRESCRIPTION", "VIEW_PRESCRIPTION_ITEM", "CREATE_PHARMACY_ORDER",
                "VIEW_PATIENT_PHARMACY_ORDER", "VIEW_ALL_PHARMACY_ORDER", "ADD_PHARMACY_ORDER_ITEM",
                "EDIT_PHARMACY_ORDER_ITEM", "REMOVE_PHARMACY_ORDER_ITEM", "CANCEL_PHARMACY_ORDER",
                "COMPLETE_PHARMACY_ORDER", "GENERATE_PHARMACY_INVOICE", "APPLY_FOR_LEAVE",
                "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE"));

        for (String permission : pharmacyStaffPermissions) {
            Permission p = permissionRepository.findByName(permission).orElse(null);
            if (p == null) {
                Permission newPermission = new Permission(permission, null);
                permissionRepository.save(newPermission);
                permissionId = newPermission.getId();
            } else {
                permissionId = p.getId();
            }
            PermissionSetRequestDto setPermission = new PermissionSetRequestDto(
                    rolePharmacyStaff.getId(),
                    permissionId);
            rolePermissionService.setPermissions(setPermission);
        }
    }
}
