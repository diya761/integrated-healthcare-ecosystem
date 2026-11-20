package com.healthcare.backend.role.service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.rolepermission.dto.PermissionSetRequestDto;
import com.healthcare.backend.rolepermission.entity.Permission;
import com.healthcare.backend.rolepermission.repository.PermissionRepository;
import com.healthcare.backend.rolepermission.service.RolePermissionService;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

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

    @Auditable(action = "ROLE_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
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

    public Map<UUID, List<String>> viewPermissions(UUID id) {
        Role role = roleRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("No such active role exists."));

        return role.getRolePermissions().stream()
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(
                        rp -> rp.getId(),
                        Collectors.mapping(rp -> rp.getPermission().getName(), Collectors.toList())));
    }

    @Auditable(action = "ROLE_DEACTIVATED", entityType = "ROLE", entityId = "#roleId")
    public void deactivateRole(UUID roleId) {
        Role role = roleRepository.findByIdAndActiveTrue(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("No such active role exists."));

        role.setActive(false);
        roleRepository.save(role);
    }

    @Auditable(action = "HOSPITAL_DEFAULT_ROLES_CREATED", entityType = "HOSPITAL", entityId = "#hospital.id")
    public void createDefaultRolesForHospital(Hospital hospital) {
        // Add role HospitalAdmin and its permissions to every hospital when created
        Role roleAdmin = new Role();
        roleAdmin.setName("ROLE_HOSPITAL_ADMIN");
        roleAdmin.setHospital(hospital);

        roleRepository.save(roleAdmin);

        List<String> adminPermissions = new ArrayList<>(List.of(
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                "CREATE_DEPARTMENT", "MANAGE_HOSPITAL", "DEACTIVATE_DEPARTMENT", "ACTIVATE_DEPARTMENT",
                "VIEW_DEPT_DOCTORS", "EDIT_DEPARTMENT", "UPDATE_HOSPITAL_DETAILS", "VIEW_HOSPITAL_DOCTORS",
                "VIEW_JOIN_REQUESTS", "APPROVE_HOSPITAL_JOIN_REQUEST", "REJECT_HOSPITAL_JOIN_REQUEST",
                "REMOVE_USER_HOSPITAL_ROLE", "VIEW_HOSPITAL_INVOICES", "VIEW_ALL_USERS", "SET_ROLE_PERMISSION",
                "DELETE_ROLE_PERMISSION", "ADD_ROLE", "VIEW_PERMISSIONS_OF_A_ROLE", "DEACTIVATE_ROLE", "ADD_PHARMACY",
                "UPDATE_PHARMACY", "DEACTIVATE_PHARMACY", "ACTIVATE_PHARMACY", "VIEW_ALL_PHARMACY_USERS",
                "VIEW_ALL_HOSPITAL_LEAVES", "APPROVE_LEAVE", "REJECT_LEAVE", "CREATE_LABORATORY",
                "DEACTIVATE_LABORATORY", "ACTIVATE_LABORATORY", "ADD_LAB_TEST", "REMOVE_LAB_TEST", "EDIT_LAB_TEST",
                "VIEW_LAB_STAFF", "EDIT_LABORATORY",
                "VIEW_ROLES_PERMISSIONS", "VIEW_HOSPITALS"));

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
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                "VIEW_MY_APPOINTMENTS", "CANCEL_DOCTOR_APPOINTMENTS", "VIEW_APPOINTMENT", "VIEW_PATIENT_EHR",
                "VIEW_EHR", "VIEW_PATIENT_INVOICES", "VIEW_APPOINTMENT_INVOICE", "VIEW_PRESCRIPTION",
                "VIEW_PRESCRIPTION_ITEM", "VIEW_PATIENT_PHARMACY_ORDER", "CREATE_PRESCRIPTION_PHARMACY_ORDER",
                "VIEW_DRAFT_ORDER", "VIEW_LAB_ITEM_RESULT",
                "CANCEL_LAB_ORDER_ITEM", "VIEW_LAB_ORDER"));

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
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER", "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                "VIEW_DOCTOR_APPOINTMENTS", "CHANGE_STATUS_DOCTOR_APPOINTMENTS", "RESCHEDULE_DOCTOR_APPOINTMENTS",
                "START_CONSULTATION", "VIEW_APPOINTMENT", "CREATE_EHR", "EDIT_EHR", "VIEW_EHR", "ADD_PRESCRIPTION",
                "ADD_PRESCRIPTION_ITEM", "EDIT_PRESCRIPTION_ITEM", "REMOVE_PRESRIPTION_ITEM", "VIEW_PRESCRIPTION",
                "VIEW_PRESCRIPTION_ITEM", "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE",
                "ADD_LAB_ORDER_ITEM", "VIEW_LAB_STAFF", "VIEW_LAB_ITEM_RESULT",
                "CANCEL_LAB_ORDER_ITEM", "REMOVE_LAB_ORDER_ITEM", "UPDATE_LAB_ORDER_ADD_ITEM",
                "VIEW_PATIENT_QUEUE"));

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
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                "VIEW_DOCTOR_APPOINTMENTS", "VIEW_HOSPITAL_APPOINTMENTS", "CHANGE_STATUS_DOCTOR_APPOINTMENTS",
                "RESCHEDULE_DOCTOR_APPOINTMENTS", "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE"));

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
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER", "VIEW_LAB_ITEM_RESULT",
                "VIEW_MY_LABS", "MANAGE_LAB_ORDERS", "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE",
                "VIEW_LAB_DRAFT_ORDERS", "VIEW_HOSPITAL_ALL_LAB_ORDERS", "MARK_IN_PROGRESS_LAB_ORDER",
                "MARK_NO_SHOW_LAB_ORDER", "DELETE_LAB_ORDER", "ADD_LAB_ITEM_RESULT", "ADD_LAB_ORDER_ITEM",
                "VIEW_LAB_ORDER", "VIEW_ALL_LAB_ORDERS", "VIEW_LAB_ORDER_ITEM", "MARK_IN_PROGRESS_LAB_ORDER",
                "CANCEL_LAB_ORDER_ITEM", "ADD_LAB_ORDER_ITEM_RESULTS", "UPDATE_LAB_ORDER_ADD_ITEM", "SCHEDULE_LAB_ORDER_ITEM"));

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
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                "MANAGE_MEDICINE", "ADD_MEDICINE", "EDIT_MEDICINE", "REMOVE_MEDICINE", "UPDATE_MEDICINE",
                "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES", "CANCEL_MY_LEAVE"));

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
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                "VIEW_ALL_PHARMACY_USERS", "VIEW_MY_PHARMACIES", "MANAGE_PHARMACY_INVENTORY",
                "ADD_PHARMACY_INVENTORY_ITEM", "REMOVE_PHARMACY_INVENTORY_ITEM", "VIEW_PHARMACY_INVENTORY",
                "EDIT_PHARMACY_INVENTORY_ITEM", "RESTOCK_PHARMACY_INVENTORY_ITEM", "MANAGE_PHARMACY_ORDERS",
                "VIEW_PATIENT_PHARMACY_ORDER", "VIEW_ALL_PHARMACY_ORDER", "ADD_PHARMACY_ORDER_ITEM",
                "EDIT_PHARMACY_ORDER_ITEM", "EDIT_PHARMACY_ORDER", "COMPLETE_PHARMACY_ORDER",
                "GENERATE_PHARMACY_INVOICE", "VIEW_DRAFT_PHARMACY_ORDERS", "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES",
                "CANCEL_MY_LEAVE"));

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
                "BOOK_APPOINTMENT", "VIEW_ALL_ACTIVE_HOSPITALS", "CREATE_HOSPITAL_JOIN_REQUEST", "VIEW_INVOICE_DETAILS",
                "UPDATE_USER_PROFILE", "VIEW_USER_PROFILE", "DEACTIVATE_USER", "VIEW_ALL_ROLE_PERMISSION",
                "VIEW_PHARMACY", "VIEW_ALL_HOSPITAL_PHARAMCY", "VIEW_ALL_PHARAMCY", "PLACE_PHARMACY_ORDER",
                "CREATE_PHARMACY_ORDER", "VIEW_MY_PHARMACY_ORDERS", "CANCEL_PHARMACY_ORDER",
                "REMOVE_PHARMACY_ORDER_ITEM", "VIEW_DRAFT_ORDER", "EDIT_PHARMACY_ORDER_QUANTITY_ITEM",
                "VIEW_MY_NOTIFICATIONS", "DELETE_NOTIFICATION", "VIEW_ALL_MEDICINE", "VIEW_ALL_LABORATORIES",
                "VIEW_ALL_LAB_TESTS", "VIEW_HOSPITAL_LABS", "VIEW_LAB_TESTS", "CREATE_LAB_ORDER", "VIEW_MY_DRAFT_ORDER",
                "VIEW_LAB_ORDER_ITEM", "CONFIRM_LAB_ORDER",
                "VIEW_MY_PHARMACIES", "VIEW_PHARMACY_INVENTORY", "MANAGE_PHARMACY_ORDERS",
                "VIEW_PATIENT_PHARMACY_ORDER", "VIEW_ALL_PHARMACY_ORDER", "ADD_PHARMACY_ORDER_ITEM",
                "EDIT_PHARMACY_ORDER_ITEM", "EDIT_PHARMACY_ORDER", "COMPLETE_PHARMACY_ORDER",
                "GENERATE_PHARMACY_INVOICE", "VIEW_DRAFT_PHARMACY_ORDERS", "APPLY_FOR_LEAVE", "VIEW_ALL_MY_LEAVES",
                "CANCEL_MY_LEAVE",
                "VIEW_PHARMACY_INVENTORY"));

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
