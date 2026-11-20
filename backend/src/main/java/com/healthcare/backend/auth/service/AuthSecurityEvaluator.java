package com.healthcare.backend.auth.service;

import com.healthcare.backend.ehr.repository.EhrRepository;
import com.healthcare.backend.invoice.repository.InvoiceRepository;
import com.healthcare.backend.notification.repository.NotificationRepository;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Component;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.department.entity.Department;
import com.healthcare.backend.department.repository.DepartmentRepository;
import com.healthcare.backend.ehr.entity.Ehr;
import com.healthcare.backend.hospital.entity.HospitalJoinRequest;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalJoinRequestRepository;
import com.healthcare.backend.invoice.entity.Invoice;
import com.healthcare.backend.laboratory.entity.LabTest;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LabTestRepository;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;
import com.healthcare.backend.laborder.entity.LabOrder;
import com.healthcare.backend.laborder.entity.LabOrderItem;
import com.healthcare.backend.laborder.repository.LabOrderItemRepository;
import com.healthcare.backend.laborder.repository.LabOrderRepository;
import com.healthcare.backend.leave.entity.Leave;
import com.healthcare.backend.leave.repository.LeaveRepository;
import com.healthcare.backend.notification.entity.Notification;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;
import com.healthcare.backend.pharmacy.repository.PharmacyInventoryItemRepository;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;
import com.healthcare.backend.pharmacyorder.entity.PharmacyOrder;
import com.healthcare.backend.pharmacyorder.entity.PharmacyOrderItem;
import com.healthcare.backend.pharmacyorder.repository.PharmacyOrderItemRepository;
import com.healthcare.backend.pharmacyorder.repository.PharmacyOrderRepository;
import com.healthcare.backend.prescription.entity.Prescription;
import com.healthcare.backend.prescription.entity.PrescriptionItem;
import com.healthcare.backend.prescription.repository.PrescriptionItemRepository;
import com.healthcare.backend.prescription.repository.PrescriptionRepository;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.rolepermission.entity.RolePermission;
import com.healthcare.backend.rolepermission.repository.RolePermissionRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;
import com.healthcare.backend.user.service.UserService;

@Component("hospitalSecurity")
public class AuthSecurityEvaluator {

    private final NotificationRepository notificationRepository;
    private final InvoiceRepository invoiceRepository;
    private final EhrRepository ehrRepository;
    private final LeaveRepository leaveRepository;
    private final PharmacyOrderItemRepository pharmacyOrderItemRepository;
    private final PharmacyOrderRepository pharmacyOrderRepository;
    private final PrescriptionItemRepository prescriptionItemRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final UserService userService;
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
            PharmacyInventoryItemRepository pharmacyInventoryItemRepository, UserService userService,
            PrescriptionRepository prescriptionRepository, PrescriptionItemRepository prescriptionItemRepository,
            PharmacyOrderRepository pharmacyOrderRepository, PharmacyOrderItemRepository pharmacyOrderItemRepository,
            LeaveRepository leaveRepository, EhrRepository ehrRepository, InvoiceRepository invoiceRepository,
            NotificationRepository notificationRepository) {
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
        this.userService = userService;
        this.prescriptionRepository = prescriptionRepository;
        this.prescriptionItemRepository = prescriptionItemRepository;
        this.pharmacyOrderRepository = pharmacyOrderRepository;
        this.pharmacyOrderItemRepository = pharmacyOrderItemRepository;
        this.leaveRepository = leaveRepository;
        this.ehrRepository = ehrRepository;
        this.invoiceRepository = invoiceRepository;
        this.notificationRepository = notificationRepository;
    }

    // check if the logged-in user has targetPermission within the hospital with
    // hospitalId
    public boolean hasHospitalPermission(String hospitalId, String targetPermission) {

        Users user = userService.fetchCurrentUser();

        try {
            UUID targetHospitalId = UUID.fromString(hospitalId);

            return rolePermissionRepository.hasHospitalPermission(
                    user.getEmail(), targetHospitalId, targetPermission);

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    // check if current user can approve hospital join requests
    public boolean canAdminApproveRequest(String requestId, String targetPermission) {

        UUID id = UUID.fromString(requestId);

        // Fetch request entry
        HospitalJoinRequest joinRequest = hospitalJoinRequestRepository.findById(id)
                .orElse(null);
        if (joinRequest == null || joinRequest.getHospital() == null) {
            return false;
        }
        // Extract the target hospital ID string
        String targetHospitalId = joinRequest.getHospital().getId().toString();

        // Checking permission
        return hasHospitalPermission(targetHospitalId, targetPermission);
    }

    public boolean canAdminRemoveUserRole(UUID identityId) {
        HospitalUsersIdentity user = hospitalJoinRepository.findById(identityId)
                .orElse(null);
        if (user == null || user.getHospital() == null) {
            return false;
        }
        // Extract the target hospital ID string
        String targetHospitalId = user.getHospital().getId().toString();

        // Checking permission
        return hasHospitalPermission(targetHospitalId, "REMOVE_USER_HOSPITAL_ROLE");
    }

    public boolean canDeactivateDept(String deptId, String targetPermission) {

        UUID id = UUID.fromString(deptId);

        Department department = departmentRepository.findById(id)
                .orElse(null);
        if (department == null || department.getHospital() == null) {
            return false;
        }
        String targetHospitalId = department.getHospital().getId().toString();

        return hasHospitalPermission(targetHospitalId, targetPermission);
    }

    public boolean hasLabPermission(UUID labId, String targetPermission) {

        Laboratory lab = laboratoryRepository.findById(labId)
                .orElse(null);
        if (lab == null || lab.getHospital() == null) {
            return false;
        }
        String targetHospitalId = lab.getHospital().getId().toString();
        Users user = userService.fetchCurrentUser();

        List<HospitalUsersIdentity> identities = user.getIdentities();

        if (identities == null || identities.isEmpty()) {
            return false;
        }

        return hasHospitalPermission(targetHospitalId, targetPermission) || identities.stream().anyMatch(
                identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                        permission -> ((permission.getRole().getName().equals("ROLE_DOCTOR")))));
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

        try {
            Users user = userService.fetchCurrentUser();

            if (user == null) {
                return false;
            }

            return (user.getId().equals(requestingUser.getId()));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canViewDoctorAppointments(UUID doctorId, String targetPermission) {

        try {
            Users user = userService.fetchCurrentUser();
            if (user == null) {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();

            if (identities == null || identities.isEmpty()) {
                return false;
            }

            return (user.getId().equals(doctorId)) && identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> ((permission.getRole().getName().equals("ROLE_DOCTOR") ||
                                    permission.getRole().getName().equals("ROLE_RECEPTIONIST")) &&
                                    hasProfilePermission(doctorId,
                                            targetPermission))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canViewAppointmentDetails(UUID appointmentId, String targetPermission) {
        Users user = userService.fetchCurrentUser();
        Appointment appointment = appointmentRepository
                .findById(appointmentId)
                .orElseThrow();

        String hospitalId = appointment.getHospital().getId().toString();

        List<HospitalUsersIdentity> identities = user.getIdentities();

        if (identities == null || identities.isEmpty()) {
            return false;
        }

        if (targetPermission.equals("CANCEL_DOCTOR_APPOINTMENTS") ||
                targetPermission.equals("START_CONSULTATION") ||
                targetPermission.equals("VIEW_APPOINTMENT")) {
            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> (((appointment.getPatient().getUser().equals(user) ||
                                    (permission.getRole().getName().equals("ROLE_DOCTOR")
                                            && (user.equals(appointment.getDoctor().getUser()))))
                                    &&
                                    hasHospitalPermission(hospitalId, targetPermission)))));
        }
        return identities.stream().anyMatch(
                identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                        permission -> (((permission.getRole().getName().equals("ROLE_DOCTOR")
                                && (user.equals(appointment.getDoctor().getUser()))) ||
                                permission.getRole().getName().equals("ROLE_RECEPTIONIST")) &&
                                hasHospitalPermission(hospitalId, targetPermission))));
    }

    public boolean canCreateEhr(UUID appointmentId, String targetPermission) {

        try {
            Users user = userService.fetchCurrentUser();

            if (user == null) {
                return false;
            }

            if (appointmentId != null) {

                Appointment appointment = appointmentRepository.findById(appointmentId)
                        .orElse(null);

                if (appointment == null) {
                    System.out.println("Appointment not yet started.");
                    return false;
                }
                UUID doctorId = appointment.getDoctor().getUser().getId();
                UUID patientId = appointment.getPatient().getId();

                String appointmentHospitalId = appointment.getHospital().getId().toString();

                if (((targetPermission.equals("VIEW_EHR") || (targetPermission.equals("CREATE_EHR")) && doctorId != null
                        && !user.getId().equals(doctorId))) &&
                        hasHospitalPermission(appointmentHospitalId, targetPermission)) {
                    return true;
                } else if (targetPermission.equals("VIEW_EHR") && patientId != null && !user.getId().equals(patientId)
                        &&
                        hasHospitalPermission(appointmentHospitalId, targetPermission)) {
                    return true;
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

    public boolean canEditEhr(UUID ehrId) {
        if (ehrId == null) {
            return false;
        }

        Users user = userService.fetchCurrentUser();
        if (user == null || user.getId() == null) {
            return false;
        }

        Ehr ehr = ehrRepository.findById(ehrId).orElse(null);
        if (ehr == null || ehr.getAppointment() == null) {
            System.out.println("EHR or associated appointment not found for ID: {}" + ehrId);
            return false;
        }

        Appointment appointment = ehr.getAppointment();
        if (appointment.getHospital() == null || appointment.getHospital().getId() == null) {
            return false;
        }

        UUID hospitalId = appointment.getHospital().getId();
        UUID doctorUserId = (appointment.getDoctor() != null && appointment.getDoctor().getUser() != null)
                ? appointment.getDoctor().getUser().getId()
                : null;

        // Check if the user is the assigned doctor OR has the explicit hospital
        // permission
        boolean isAssignedDoctor = user.getId().equals(doctorUserId);
        boolean hasPermission = hasHospitalPermission(hospitalId.toString(), "EDIT_EHR");

        if (!isAssignedDoctor && !hasPermission) {
            return false;
        }

        // Verify the user holds ROLE_DOCTOR specifically for this hospital
        List<HospitalUsersIdentity> identities = user.getIdentities();
        if (identities == null || identities.isEmpty()) {
            return false;
        }

        return identities.stream().anyMatch(identity -> identity.getHospital() != null &&
                hospitalId.equals(identity.getHospital().getId()) &&
                identity.getRole() != null &&
                "ROLE_DOCTOR".equals(identity.getRole().getName()));
    }

    public boolean canViewEhr(UUID patientId) {

        try {
            Users user = userService.fetchCurrentUser();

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

    public boolean canViewLabOrder(UUID id, String targetPermission) {
        Users user = userService.fetchCurrentUser();
        if (user == null || targetPermission == null || id == null) {
            return false;
        }

        if (targetPermission.contains("DRAFT") || targetPermission.contains("PATIENT_LAB_ORDERS")) {
            return Objects.equals(user.getId(), id);
        }

        LabOrder labOrder = labOrderRepository.findById(id).orElse(null);
        if (labOrder == null || user.getIdentities() == null || user.getIdentities().isEmpty()) {
            return false;
        }

        Set<String> userRoles = user.getIdentities().stream()
                .map(i -> i.getRole())
                .filter(Objects::nonNull)
                .map(role -> role.getName())
                .collect(Collectors.toSet());

        if (targetPermission.contains("DELETE")) {
            return isAuthorizedLabStaff(userRoles, labOrder, targetPermission);
        }

        if (targetPermission.contains("CONFIRM")) {
            return isPatientOrCreator(user, userRoles, labOrder)
                    || isAuthorizedLabStaff(userRoles, labOrder, targetPermission);
        }

        // Default VIEW permission
        return isPatientOrCreator(user, userRoles, labOrder)
                || isAssignedDoctor(user, userRoles, labOrder, targetPermission)
                || isAuthorizedLabStaff(userRoles, labOrder, targetPermission);
    }

    private boolean isPatientOrCreator(Users user, Set<String> roles, LabOrder labOrder) {
        Appointment appointment = labOrder.getAppointment();
        if (appointment != null) {
            Users patientUser = (appointment.getPatient() != null) ? appointment.getPatient().getUser() : null;
            return roles.contains("ROLE_PATIENT")
                    && patientUser != null
                    && Objects.equals(user.getId(), patientUser.getId());
        }
        Users creator = labOrder.getCreatedBy();
        return creator != null && Objects.equals(user.getId(), creator.getId());
    }

    private boolean isAssignedDoctor(Users user, Set<String> roles, LabOrder labOrder, String targetPermission) {
        Appointment appointment = labOrder.getAppointment();
        if (appointment == null || !roles.contains("ROLE_DOCTOR")) {
            return false;
        }
        Users doctorUser = (appointment.getDoctor() != null) ? appointment.getDoctor().getUser() : null;
        boolean isDoctorOnAppointment = doctorUser != null && Objects.equals(user.getId(), doctorUser.getId());

        return isDoctorOnAppointment && checkHospitalAccess(appointment, targetPermission);
    }

    private boolean isAuthorizedLabStaff(Set<String> roles, LabOrder labOrder, String targetPermission) {
        if (!roles.contains("ROLE_LAB_STAFF")) {
            return false;
        }
        return checkHospitalAccess(labOrder.getAppointment(), targetPermission);
    }

    private boolean checkHospitalAccess(Appointment appointment, String targetPermission) {
        if (appointment != null && appointment.getHospital() != null) {
            return hasHospitalPermission(appointment.getHospital().getId().toString(), targetPermission);
        }
        return true;
    }

    public boolean canViewOrCancelLabOrderItem(UUID itemId, String targetPermission) {

        LabOrderItem item = labOrderItemRepository.findById(itemId).orElse(null);

        if (item == null)
            return false;

        try {
            Users user = userService.fetchCurrentUser();

            if (user == null) {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();

            if (identities == null || identities.isEmpty()) {
                return false;
            }

            if (targetPermission.contains("MARK") || targetPermission.contains("SCHEDULE")
                    || targetPermission.contains("ADD_LAB_ITEM_RESULT")) {
                return identities.stream().anyMatch(
                        identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                                permission -> ((permission.getRole().getName().equals("ROLE_LAB_STAFF"))
                                        &&
                                        (hasHospitalPermission(
                                                item.getLabTest().getLab().getHospital().getId().toString(),
                                                targetPermission)))));
            }

            if (targetPermission.equals("REMOVE_LAB_ORDER_ITEM")) {
                return identities.stream().anyMatch(
                        identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                                permission -> (((item.getLabOrder().getAppointment() != null &&
                                        user.getId().equals(
                                                item.getLabOrder().getAppointment().getDoctor().getUser().getId())
                                        &&
                                        permission.getRole().getName().equals("ROLE_DOCTOR"))) ||
                                        (user.getId().equals(
                                                item.getLabOrder().getPatient().getId())))));
            }

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> (((user.getEmail().equals(item.getLabOrder().getPatientEmail()) ||
                                    (item.getLabOrder().getAppointment() != null && user.getId()
                                            .equals(item.getLabOrder().getAppointment().getPatient().getUser().getId()))
                                            &&
                                            permission.getRole().getName().equals("ROLE_PATIENT"))
                                    ||
                                    (permission.getRole().getName().equals("ROLE_LAB_STAFF")) ||
                                    (item.getLabOrder().getAppointment() != null &&
                                            user.getId().equals(
                                                    item.getLabOrder().getAppointment().getDoctor().getUser().getId())
                                            &&
                                            permission.getRole().getName().equals("ROLE_DOCTOR")))
                                    &&
                                    (item.getLabOrder().getAppointment() != null ? hasHospitalPermission(
                                            item.getLabOrder().getAppointment().getHospital().getId().toString(),
                                            targetPermission) : true))));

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

        if (targetPermission.equals("REMOVE_LAB_TEST") || targetPermission.equals("EDIT_LAB_TEST")) {
            LabTest test = labTestRepository.findById(id).orElse(null);
            if (test == null) {
                return false;
            }
            String testHospitalId = test.getLab().getHospital().getId().toString();
            return hasHospitalPermission(testHospitalId, "REMOVE_LAB_TEST");
        }

        return false;
    }

    public boolean viewMyPharmacyOrder(UUID id, String targetPermission) {
        Users currentUser = userService.fetchCurrentUser();

        if (targetPermission.endsWith("_ITEM")) {
            PharmacyOrderItem item = pharmacyOrderItemRepository.findById(id).orElse(null);
            if (item == null)
                return false;

            return item.getPharmacyOrder().getCreatedBy().equals(currentUser);
        }

        if (targetPermission.equals("VIEW_DRAFT_ORDER")) {
            Prescription prescription = prescriptionRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("No such prescription exists"));

            return prescription.getAppointment().getPatient().getUser().equals(currentUser)
                    || prescription.getAppointment().getDoctor().getUser().equals(currentUser);
        }

        PharmacyOrder order = pharmacyOrderRepository.findById(id).orElse(null);
        if (order == null)
            return false;

        return order.getCreatedBy().equals(currentUser);
    }

    public boolean viewMyPharmacyOrders(List<UUID> ids, String targetPermission) {
        Users currentUser = userService.fetchCurrentUser();
        for (UUID id : ids) {
            PharmacyOrder order = pharmacyOrderRepository.findById(id).orElse(null);
            if (order == null)
                return false;

            if (!order.getCreatedBy().equals(currentUser)) {
                return false;
            }
        }
        return true;
    }

    public boolean hasNotificationPermission(UUID notificationId, String targetPermission) {

        Notification notification = notificationRepository.findById(notificationId).orElse(null);
        if (notification == null)
            return false;

        return notification.getSentTo().equals(userService.fetchCurrentUser());

    }

    public boolean hasPharmacyPermission(UUID pharmacyId, String targetPermission) {

        Pharmacy pharmacy = pharmacyRepository.findById(pharmacyId).orElse(null);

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

    public boolean isMedicineHead() {

        try {
            Users user = userService.fetchCurrentUser();

            if (user == null) {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();

            if (identities == null || identities.isEmpty()) {
                return false;
            }

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> ((permission.getRole().getName().equals("ROLE_MEDICINE_HEAD")))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean isPharmacyManager() {

        try {
            Users user = userService.fetchCurrentUser();

            if (user == null) {
                return false;
            }

            List<HospitalUsersIdentity> identities = user.getIdentities();

            if (identities == null || identities.isEmpty()) {
                return false;
            }

            return identities.stream().anyMatch(
                    identity -> identity.getRole().getRolePermissions().stream().anyMatch(
                            permission -> ((permission.getRole().getName().equals("ROLE_PHARMACY_MANAGER")))));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean canAddPrescription(UUID appointmentId, String targetPermission) {

        Appointment appointment = appointmentRepository.findByIdAndInProgress(appointmentId).orElse(null);

        if (appointment == null)
            return false;

        UUID doctorId = appointment.getDoctor().getUser().getId();

        Users currentUser = userService.fetchCurrentUser();

        List<HospitalUsersIdentity> identities = currentUser.getIdentities();

        if (identities == null || identities.isEmpty()) {
            return false;
        }

        try {
            return (doctorId.equals(currentUser.getId()) &&
                    identities.stream().anyMatch(identity -> identity.getRole().getName().equals("ROLE_DOCTOR")
                            && hasHospitalPermission(appointment.getHospital().getId().toString(), targetPermission)));

        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    public boolean hasPrescriptionPermission(UUID id, String targetPermission) {

        Users currentUser = userService.fetchCurrentUser();

        List<HospitalUsersIdentity> identities = currentUser.getIdentities();

        if (identities == null || identities.isEmpty()) {
            return false;
        }

        if (targetPermission.equals("ADD_PRESCRIPTION_ITEM")) {

            Prescription prescription = prescriptionRepository.findById(id).orElse(null);

            if (prescription == null)
                return false;

            UUID doctorId = prescription.getAppointment().getDoctor().getUser().getId();

            try {
                return (doctorId.equals(currentUser.getId()) &&
                        identities.stream().anyMatch(identity -> identity.getRole().getName().equals("ROLE_DOCTOR")
                                && hasHospitalPermission(prescription.getAppointment().getHospital().getId().toString(),
                                        targetPermission)));

            } catch (IllegalArgumentException e) {
                return false;
            }

        } else {
            PrescriptionItem item = prescriptionItemRepository.findById(id).orElse(null);

            if (item == null)
                return false;

            UUID doctorId = item.getPrescription().getAppointment().getDoctor().getUser().getId();

            try {
                return (doctorId.equals(currentUser.getId()) &&
                        identities.stream().anyMatch(identity -> identity.getRole().getName().equals("ROLE_DOCTOR")
                                && hasHospitalPermission(
                                        item.getPrescription().getAppointment().getHospital().getId().toString(),
                                        targetPermission)));

            } catch (IllegalArgumentException e) {
                return false;
            }
        }
    }

    public boolean viewPrescription(UUID id, String targetPermission) {

        Users currentUser = userService.fetchCurrentUser();

        List<HospitalUsersIdentity> identities = currentUser.getIdentities();

        if (identities == null || identities.isEmpty()) {
            return false;
        }

        if (targetPermission.endsWith("PRESCRIPTION")) {

            Prescription prescription = prescriptionRepository.findById(id).orElse(null);

            if (prescription == null)
                return false;

            UUID doctorId = prescription.getAppointment().getDoctor().getUser().getId();
            UUID patientId = prescription.getAppointment().getPatient().getUser().getId();

            try {
                return identities.stream().anyMatch(identity -> ((identity.getRole().getName().equals("ROLE_DOCTOR") &&
                        doctorId.equals(currentUser.getId())) ||
                        (identity.getRole().getName().equals("ROLE_PATIENT") &&
                                patientId.equals(currentUser.getId())))
                        && hasHospitalPermission(prescription.getAppointment().getHospital().getId().toString(),
                                targetPermission));

            } catch (IllegalArgumentException e) {
                return false;
            }
        } else {

            PrescriptionItem item = prescriptionItemRepository.findById(id).orElse(null);

            if (item == null)
                return false;

            UUID doctorId = item.getPrescription().getAppointment().getDoctor().getUser().getId();
            UUID patientId = item.getPrescription().getAppointment().getPatient().getId();

            try {
                return identities.stream().anyMatch(identity -> ((identity.getRole().getName().equals("ROLE_DOCTOR") &&
                        doctorId.equals(currentUser.getId())) ||
                        (identity.getRole().getName().equals("ROLE_PATIENT") &&
                                patientId.equals(currentUser.getId()))
                        ||
                        (identity.getRole().getName().equals("ROLE_PHARMACY_MANAGER")) ||
                        (identity.getRole().getName().equals("ROLE_PHARMACY_STAFF")))
                        && hasHospitalPermission(
                                item.getPrescription().getAppointment().getHospital().getId().toString(),
                                targetPermission));

            } catch (IllegalArgumentException e) {
                return false;
            }
        }
    }

    public boolean canViewPatientInvoice(UUID patientId, String targetPermission) {

        Users currentUser = userService.fetchCurrentUser();

        if (currentUser == null)
            return false;

        try {
            return (currentUser.getId().equals(patientId));
        } catch (IllegalArgumentException e) {
            return false;
        }

    }

    public boolean canViewInvoice(UUID id, String targetPermission) {

        Users currentUser = userService.fetchCurrentUser();

        if (targetPermission.equals("VIEW_APPOINTMENT_INVOICE")) {
            Appointment appointment = appointmentRepository.findById(id).orElse(null);
            if (appointment != null) {
                return appointment.getPatient().getUser().equals(currentUser);
            }
        } else if (targetPermission.equals("VIEW_INVOICE_DETAILS")) {
            Invoice invoice = invoiceRepository.findById(id).orElse(null);
            return invoice.getPatient().equals(currentUser);
        }

        return false;
    }

    public boolean handleOwnPharmacyOrders(UUID id, String targetPermission) {

        Users currentUser = userService.fetchCurrentUser();

        if (currentUser == null)
            return false;

        List<HospitalUsersIdentity> identities = currentUser.getIdentities();

        if (identities == null || identities.isEmpty()) {
            return false;
        }
        String targetHospitalId;

        if (targetPermission.equals("ADD_PHARMACY_ORDER_ITEM")) {

            PharmacyOrder order = pharmacyOrderRepository.findById(id).orElse(null);

            if (order == null)
                return false;

            // PharmacyStaff and PharmacyManager for their pharmacy
            targetHospitalId = order.getPharmacy().getHospital().getId().toString();

        } else if (targetPermission.endsWith("_ITEM")) {
            PharmacyOrderItem item = pharmacyOrderItemRepository.findById(id).orElse(null);

            if (item == null)
                return false;

            // PharmacyStaff and PharmacyManager for their pharmacy
            targetHospitalId = item.getPharmacyOrder().getPharmacy().getHospital().getId().toString();

        } else if (targetPermission.equals("VIEW_PATIENT_PHARMACY_ORDER") ||
                targetPermission.equals("CANCEL_PHARMACY_ORDER")) {

            PharmacyOrder order = pharmacyOrderRepository.findById(id).orElse(null);

            if (order == null)
                return false;

            // Patient for their appointment's pharmacy order
            if (order.getPatient() != null
                    && identities.stream()
                            .anyMatch(identity -> (identity.getRole().getName().equals("ROLE_PATIENT")))) {

                Users patient = order.getPatient();

                targetHospitalId = order.getPharmacy().getHospital().getId().toString();

                return identities.stream()
                        .anyMatch(identity -> ((currentUser.getId().equals(patient.getId()) &&
                                identity.getRole().getName().equals("ROLE_PATIENT")))
                                &&
                                hasHospitalPermission(targetHospitalId, targetPermission));

            }
            // PharmacyStaff and PharmacyManager for their pharmacy
            else {
                targetHospitalId = order.getPharmacy().getHospital().getId().toString();
            }

        } else {
            PharmacyOrder order = pharmacyOrderRepository.findById(id).orElse(null);

            if (order == null)
                return false;

            // PharmacyStaff and PharmacyManager for their pharmacy
            targetHospitalId = order.getPharmacy().getHospital().getId().toString();

        }

        return hasHospitalPermission(targetHospitalId, targetPermission);
    }

    public boolean canHandleLeaves(UUID leaveId, String targetPermission) {

        Users currentUser = userService.fetchCurrentUser();

        if (currentUser == null)
            return false;

        List<HospitalUsersIdentity> identities = currentUser.getIdentities();

        if (identities == null || identities.isEmpty()) {
            return false;
        }

        Leave leave = leaveRepository.findById(leaveId).orElse(null);

        if (leave == null)
            return false;

        return hasHospitalPermission(leave.getHospital().getId().toString(), targetPermission);
    }

    public boolean manageOwnLeaves(UUID leaveId, String targetPermission) {

        Users currentUser = userService.fetchCurrentUser();

        if (currentUser == null)
            return false;

        Leave leave = leaveRepository.findById(leaveId).orElse(null);

        if (leave == null)
            return false;

        return (currentUser.getId().equals(leave.getTakenBy().getUser().getId()) &&
                hasHospitalPermission(leave.getHospital().getId().toString(), targetPermission));
    }
}
