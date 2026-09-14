package com.healthcare.backend.laborder.service;

import com.healthcare.backend.ehr.entity.Ehr;
import com.healthcare.backend.ehr.repository.EhrRepository;
import com.healthcare.backend.invoice.service.InvoiceService;
import com.healthcare.backend.laborder.repository.LabOrderItemRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.invoice.dto.CreateInvoiceDto;
import com.healthcare.backend.invoice.dto.CreateInvoiceItemDto;
import com.healthcare.backend.invoice.enums.InvoiceType;
import com.healthcare.backend.laboratory.entity.LabTest;
import com.healthcare.backend.laboratory.repository.LabTestRepository;
import com.healthcare.backend.laborder.dto.CreateLabOrderDto;
import com.healthcare.backend.laborder.dto.CreateLabOrderItemDto;
import com.healthcare.backend.laborder.dto.LabOrderItemResponseDto;
import com.healthcare.backend.laborder.dto.LabOrderResponseDto;
import com.healthcare.backend.laborder.entity.LabOrder;
import com.healthcare.backend.laborder.entity.LabOrderItem;
import com.healthcare.backend.laborder.enums.LabOrderStatusEnum;
import com.healthcare.backend.laborder.repository.LabOrderRepository;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Service
public class LabOrderService {

        private final InvoiceService invoiceService;
        private final EhrRepository ehrRepository;
        private final LabOrderItemRepository labOrderItemRepository;
        private LabOrderRepository labOrderRepository;
        private AppointmentRepository appointmentRepository;
        private HospitalJoinRepository hospitalJoinRepository;
        private LabTestRepository labTestRepository;
        private UserRepository userRepository;
        private HospitalRepository hospitalRepository;
        private RoleRepository roleRepository;
        private ObjectMapper objectMapper;

        public LabOrderService(
                        LabOrderRepository labOrderRepository,
                        AppointmentRepository appointmentRepository,
                        HospitalJoinRepository hospitalJoinRepository,
                        LabTestRepository labTestRepository,
                        UserRepository userRepository,
                        HospitalRepository hospitalRepository,
                        RoleRepository roleRepository,
                        LabOrderItemRepository labOrderItemRepository,
                        ObjectMapper objectMapper,
                        EhrRepository ehrRepository, InvoiceService invoiceService) {
                this.labOrderRepository = labOrderRepository;
                this.appointmentRepository = appointmentRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.labTestRepository = labTestRepository;
                this.userRepository = userRepository;
                this.roleRepository = roleRepository;
                this.hospitalRepository = hospitalRepository;
                this.labOrderItemRepository = labOrderItemRepository;
                this.ehrRepository = ehrRepository;
                this.objectMapper = objectMapper;
                this.invoiceService = invoiceService;
        }

        public LabOrderResponseDto createLabOrder(CreateLabOrderDto request) {

                LabOrder order = new LabOrder();

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new RuntimeException("No such active hospital exists."));

                order.setHospital(hospital);

                boolean autoCreateEhr = false;

                // case 1: patient has appointment
                if (request.getAppointmentId() != null) {
                        Appointment appointment = appointmentRepository
                                        .findByIdAndInProgress(request.getAppointmentId())
                                        .orElseThrow(() -> new RuntimeException("No such appointment exists."));

                        order.setAppointment(appointment);

                        order.setPatient(appointment.getPatient());
                }
                // case 2: patient is registered on platform but doesnt have appointment
                else if (request.getPatientEmail() != null) {

                        Users user = userRepository.findByEmailAndEnabledTrue(request.getPatientEmail())
                                        .orElseThrow(() -> new RuntimeException("No such user exists in system."));

                        Role role = roleRepository.findByNameAndHospitalAndActiveTrue("ROLE_PATIENT", hospital)
                                        .orElseThrow(() -> new RuntimeException("Role not found."));

                        HospitalUsersIdentity patient = hospitalJoinRepository
                                        .findByUserAndHospitalAndRole(user, hospital, role).orElse(null);

                        if (patient == null) {
                                patient = new HospitalUsersIdentity();
                                patient.setHospital(hospital);
                                patient.setRole(role);
                                patient.setUser(user);

                                HospitalUsersIdentity saved = hospitalJoinRepository.save(patient);
                                order.setPatient(saved);
                        } else {
                                order.setPatient(patient);
                        }
                        autoCreateEhr = true;
                }

                // case 3: patient is not registered on platform
                if (request.getAdditionalDetails() != null) {
                        order.setAdditionalDetails(request.getAdditionalDetails());
                }

                List<LabOrderItem> items = new ArrayList<>();

                if (!request.getOrderItemsRequest().isEmpty()) {
                        for (CreateLabOrderItemDto dto : request.getOrderItemsRequest()) {
                                LabTest test = labTestRepository.findById(dto.getLabTestId())
                                                .orElseThrow(() -> new RuntimeException("No such Lab test exists."));

                                LabOrderItem item = new LabOrderItem();
                                item.setLabOrder(order);
                                item.setLabTest(test);

                                if (dto.getLabStaffId() != null) {
                                        HospitalUsersIdentity staff = hospitalJoinRepository
                                                        .findById(dto.getLabStaffId())
                                                        .orElseThrow(() -> new RuntimeException(
                                                                        "No such lab staff identity found."));

                                        item.setLabStaff(staff);
                                }

                                items.add(labOrderItemRepository.save(item));
                        }
                }

                order.setOrderItems(items);

                LabOrder saved = labOrderRepository.save(order);

                // auto-create ehr for case 2
                if (autoCreateEhr) {
                        Ehr ehr = new Ehr();
                        ehr.setLabOrder(saved);
                        ehr.setClinicalNotes("Auto-generated EHR for lab-order"
                                        + (saved.getCreatedBy() != null
                                                        ? " created by" + saved.getCreatedBy().getUser().getEmail()
                                                        : ""));

                        ehrRepository.save(ehr);
                }

                LabOrderResponseDto response = new LabOrderResponseDto(
                                saved.getId(),
                                saved.getHospital().getName(),
                                (saved.getAppointment() != null ? saved.getAppointment().getId() : null),
                                (saved.getPatient() != null ? saved.getPatient().getUser().getEmail() : null),
                                saved.getAdditionalDetails(),
                                saved.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                LabOrderStatusEnum.PENDING,
                                                null)).toList(),
                                LabOrderStatusEnum.PENDING);

                return response;
        }

        public LabOrderResponseDto viewLabOrder(UUID labOrderId) {

                LabOrder order = labOrderRepository.findById(labOrderId)
                                .orElseThrow(() -> new RuntimeException("No such lab order found."));

                return new LabOrderResponseDto(
                                order.getId(),
                                order.getHospital().getName(),
                                (order.getAppointment() != null ? order.getAppointment().getId() : null),
                                (order.getPatient() != null ? order.getPatient().getUser().getEmail() : null),
                                order.getAdditionalDetails(),
                                order.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                item.getStatus(),
                                                item.getResultReportUrl())).toList(),
                                order.getStatus());

        }

        public List<LabOrderResponseDto> viewAllHospitalLabOrder(UUID hospitalId) {

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new RuntimeException("No such active hospital exists."));

                List<LabOrder> orders = labOrderRepository.findByHospital(hospital);

                return orders.stream().map(order -> new LabOrderResponseDto(
                                order.getId(),
                                order.getHospital().getName(),
                                (order.getAppointment() != null ? order.getAppointment().getId() : null),
                                (order.getPatient() != null ? order.getPatient().getUser().getEmail() : null),
                                order.getAdditionalDetails(),
                                order.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                item.getStatus(),
                                                item.getResultReportUrl())).toList(),
                                order.getStatus()))
                                .toList();
        }

        public LabOrderItemResponseDto viewLabOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findById(itemId)
                                .orElseThrow(() -> new RuntimeException("No such order item found."));

                return new LabOrderItemResponseDto(
                                item.getId(),
                                item.getLabOrder().getId(),
                                item.getLabTest().getName(),
                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail() : null),
                                item.getStatus(),
                                item.getResultReportUrl());
        }

        public String markInProgressOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new RuntimeException("No such order item found."));

                item.setStatus(LabOrderStatusEnum.IN_PROGRESS);
                labOrderItemRepository.save(item);

                return "Status changed to IN_PROGRESS successfully.";
        }

        public String cancelOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new RuntimeException("No such order item found."));

                item.setStatus(LabOrderStatusEnum.CANCELLED);
                labOrderItemRepository.save(item);

                return "Status changed to CANCELLED successfully.";
        }

        public String addResults(UUID itemId, String url) {
                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new RuntimeException("No such order item found."));

                item.setResultReportUrl(url);
                item.setStatus(LabOrderStatusEnum.COMPLETED);

                labOrderItemRepository.save(item);

                LabOrder order = item.getLabOrder();

                if (order.getOrderItems().stream()
                                .allMatch(i -> i.getStatus().equals(LabOrderStatusEnum.COMPLETED))) {

                        order.setStatus(LabOrderStatusEnum.COMPLETED);
                        generateInvoice(order.getId());
                } else {
                        order.setStatus(LabOrderStatusEnum.IN_PROGRESS);
                }

                labOrderRepository.save(order);

                return "Successfully added results to Lab Test: " + item.getLabTest().getName();
        }

        public String addLabOrderItem(UUID labOrderId, CreateLabOrderItemDto request) {

                LabOrder labOrder = labOrderRepository.findById(labOrderId).orElseThrow(
                                () -> new RuntimeException("No such lab order found."));

                LabTest labTest = labTestRepository.findById(request.getLabTestId())
                                .orElseThrow(() -> new RuntimeException("No such Lab test exists."));

                LabOrderItem item = new LabOrderItem();
                item.setLabOrder(labOrder);
                item.setLabTest(labTest);

                if (request.getLabStaffId() != null) {
                        HospitalUsersIdentity labStaff = hospitalJoinRepository.findById(request.getLabStaffId())
                                        .orElse(null);
                        item.setLabStaff(labStaff);
                } else {
                        item.setLabStaff(null);
                }

                LabOrderItem saved = labOrderItemRepository.save(item);

                labOrder.getOrderItems().add(saved);

                return "Successfully added lab order item to Lab Order: " + labOrder.getId();
        }


        public String generateInvoice(UUID orderId) {
        LabOrder order = labOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("No such order exists"));

        BigDecimal total = BigDecimal.valueOf(0);
        for (LabOrderItem item : order.getOrderItems()) {

            total = total.add(item.getLabTest().getPrice());
        }

        // generate Invoice Item
        CreateInvoiceDto invoice = new CreateInvoiceDto();

        if (order.getAppointment() != null) {
            invoice.setAppointmentId(order.getAppointment().getId());
        }
        invoice.setHospitalId(order.getHospital().getId());
        invoice.setPatientId(order.getPatient().getId());
        invoice.setInvoiceTotal(invoice.getInvoiceTotal()
                .add(total));

        CreateInvoiceItemDto invoiceItem = new CreateInvoiceItemDto();
        invoiceItem.setInvoiceType(InvoiceType.LAB_TESTS_FEE);
        invoiceItem.setItemTotal(total);
        invoiceItem.setReferenceId(orderId);
        invoiceItem.setInvoiceDetails(objectMapper.convertValue(orderId,
                new TypeReference<Map<String, Object>>() {
                }));

        invoice.getItems().add(invoiceItem);

        invoiceService.createInvoice(invoice);

        return "Order Invoice generated and send to patient successfully.";
    }

}
