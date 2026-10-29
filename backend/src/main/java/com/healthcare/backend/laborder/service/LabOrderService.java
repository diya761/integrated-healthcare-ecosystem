package com.healthcare.backend.laborder.service;

import com.healthcare.backend.ehr.entity.Ehr;
import com.healthcare.backend.ehr.repository.EhrRepository;
import com.healthcare.backend.invoice.service.InvoiceService;
import com.healthcare.backend.laborder.repository.LabOrderItemRepository;

import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.user.service.UserService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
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
import com.healthcare.backend.laborder.dto.LabTestRequestDetailsDto;
import com.healthcare.backend.laborder.dto.ScheduleLabTestDto;
import com.healthcare.backend.laborder.entity.LabOrder;
import com.healthcare.backend.laborder.entity.LabOrderItem;
import com.healthcare.backend.laborder.enums.LabOrderItemStatusEnum;
import com.healthcare.backend.laborder.enums.LabOrderStatusEnum;
import com.healthcare.backend.laborder.repository.LabOrderRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

import jakarta.transaction.Transactional;

@Service
public class LabOrderService {

        private final UserService userService;
        private final NotificationService notificationService;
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

        public LabOrderService(
                        LabOrderRepository labOrderRepository,
                        AppointmentRepository appointmentRepository,
                        HospitalJoinRepository hospitalJoinRepository,
                        LabTestRepository labTestRepository,
                        UserRepository userRepository,
                        HospitalRepository hospitalRepository,
                        RoleRepository roleRepository,
                        LabOrderItemRepository labOrderItemRepository,
                        EhrRepository ehrRepository, InvoiceService invoiceService,
                        NotificationService notificationService,
                        UserService userService) {
                this.labOrderRepository = labOrderRepository;
                this.appointmentRepository = appointmentRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.labTestRepository = labTestRepository;
                this.userRepository = userRepository;
                this.roleRepository = roleRepository;
                this.hospitalRepository = hospitalRepository;
                this.labOrderItemRepository = labOrderItemRepository;
                this.ehrRepository = ehrRepository;
                this.invoiceService = invoiceService;
                this.notificationService = notificationService;
                this.userService = userService;
        }

        @Transactional
        @Auditable(action = "LAB_ORDER_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public LabOrderResponseDto createLabOrder(CreateLabOrderDto request) {

                LabOrder order = new LabOrder();

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active hospital exists."));

                order.setHospital(hospital);

                boolean autoCreateEhr = false;

                // case 1: patient has appointment
                if (request.getAppointmentId() != null) {
                        Appointment appointment = appointmentRepository
                                        .findByIdAndInProgress(request.getAppointmentId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such appointment exists."));

                        order.setAppointment(appointment);

                        order.setPatient(appointment.getPatient());
                }
                // case 2: patient is registered on platform but doesnt have appointment
                else if (request.getPatientEmail() != null) {

                        Users user = userRepository.findByEmailAndEnabledTrue(request.getPatientEmail())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such user exists in system."));

                        Role role = roleRepository.findByNameAndHospitalAndActiveTrue("ROLE_PATIENT", hospital)
                                        .orElseThrow(() -> new ResourceNotFoundException("Role not found."));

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
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "No such Lab test exists."));

                                LabOrderItem item = new LabOrderItem();
                                item.setLabOrder(order);
                                item.setLabTest(test);
                                item.setStatus(LabOrderItemStatusEnum.DRAFT);

                                if (dto.getLabStaffId() != null) {
                                        HospitalUsersIdentity staff = hospitalJoinRepository
                                                        .findById(dto.getLabStaffId())
                                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                                        "No such lab staff identity found."));

                                        item.setLabStaff(staff);
                                }

                                items.add(labOrderItemRepository.save(item));
                        }
                }

                order.setOrderItems(items);
                order.setCreatedBy(userService.fetchCurrentUser());

                LabOrder saved = labOrderRepository.save(order);

                if (saved.getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        saved.getPatient().getUser().getId(),
                                        "PHARMACY_ORDER_CREATED",
                                        "A pharmacy order has been created for you.");

                        notificationService.createNotification(notifcation);
                }

                // auto-create ehr for case 2
                if (autoCreateEhr) {
                        Ehr ehr = new Ehr();
                        ehr.setLabOrder(saved);
                        ehr.setClinicalNotes("Auto-generated EHR for lab-order"
                                        + (saved.getCreatedBy() != null
                                                        ? " created by" + saved.getCreatedBy().getEmail()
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
                                                LabOrderItemStatusEnum.DRAFT,
                                                null)).toList(),
                                LabOrderStatusEnum.PENDING);

                return response;
        }

        public LabOrderResponseDto viewLabOrder(UUID labOrderId) {

                LabOrder order = labOrderRepository.findById(labOrderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such lab order found."));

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
                                .orElseThrow(() -> new ResourceNotFoundException("No such active hospital exists."));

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
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                return new LabOrderItemResponseDto(
                                item.getId(),
                                item.getLabOrder().getId(),
                                item.getLabTest().getName(),
                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail() : null),
                                item.getStatus(),
                                item.getResultReportUrl());
        }

        @Auditable(action = "LAB_ORDER_ITEM_MARKED_IN_PROGRESS", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String markInProgressOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                item.setStatus(LabOrderItemStatusEnum.IN_PROGRESS);
                labOrderItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                (item.getLabOrder().getPatient().getUser() != null
                                                ? item.getLabOrder().getPatient().getUser().getId()
                                                : null),
                                "LAB TEST IN PROGRESS",
                                "Your lab test is in progress.");
                notificationService.createNotification(notifcation);

                return "Status changed to IN_PROGRESS successfully.";
        }

        @Auditable(action = "LAB_ORDER_ITEM_NO_SHOW", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String markNoShowOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                item.setStatus(LabOrderItemStatusEnum.NO_SHOW);
                labOrderItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                (item.getLabOrder().getPatient().getUser() != null
                                                ? item.getLabOrder().getPatient().getUser().getId()
                                                : null),
                                "NO SHOW FOR LAB TEST",
                                "You were not present for your lab test. Kindly request reschedule.");
                notificationService.createNotification(notifcation);

                return "Status changed to NO_SHOW successfully.";
        }

        @Auditable(action = "LAB_ORDER_ITEM_REMOVED", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String removeOrderItem(UUID itemId) {

                labOrderItemRepository.deleteById(itemId);

                return "Status changed to removed successfully.";
        }

        @Auditable(action = "LAB_ORDER_ITEM_CANCELLED", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String cancelOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                item.setStatus(LabOrderItemStatusEnum.CANCELLED);
                labOrderItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                (item.getLabOrder().getPatient().getUser() != null
                                                ? item.getLabOrder().getPatient().getUser().getId()
                                                : null),
                                "LAB_ORDER_ITEM_CANCELLED",
                                "Your lab order item is cancelled.");
                notificationService.createNotification(notifcation);

                return "Status changed to cancelled successfully.";
        }

        @Auditable(action = "LAB_ORDER_ITEM_RESULTS_ADDED", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String addResults(UUID itemId, String url) {
                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                item.setResultReportUrl(url);
                item.setStatus(LabOrderItemStatusEnum.COMPLETED);

                labOrderItemRepository.save(item);

                LabOrder order = item.getLabOrder();

                if (order.getOrderItems().stream()
                                .allMatch(i -> i.getStatus().equals(LabOrderItemStatusEnum.COMPLETED))) {

                        order.setStatus(LabOrderStatusEnum.COMPLETED);
                        generateInvoice(order.getId());
                } else {
                        order.setStatus(LabOrderStatusEnum.IN_PROGRESS);
                }

                labOrderRepository.save(order);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                (item.getLabOrder().getPatient().getUser() != null
                                                ? item.getLabOrder().getPatient().getUser().getId()
                                                : null),
                                "LAB_TEST_RESULT_UPLOADED",
                                "Result Report has been uploaded for your lab test: " + item.getLabTest().getName());
                notificationService.createNotification(notifcation);

                return "Successfully added results to Lab Test: " + item.getLabTest().getName();
        }

        @Auditable(action = "LAB_ORDER_ITEM_ADDED", entityType = "LAB_ORDER", entityId = "#labOrderId")
        public String addLabOrderItem(UUID labOrderId, CreateLabOrderItemDto request) {

                LabOrder labOrder = labOrderRepository.findById(labOrderId).orElseThrow(
                                () -> new ResourceNotFoundException("No such lab order found."));

                LabTest labTest = labTestRepository.findById(request.getLabTestId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such Lab test exists."));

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

        @Auditable(action = "LAB_ORDER_INVOICE_GENERATED", entityType = "LAB_ORDER", entityId = "#orderId")
        public String generateInvoice(UUID orderId) {
                LabOrder order = labOrderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                Map<String, BigDecimal> tests = new HashMap<>();
                BigDecimal total = BigDecimal.valueOf(0);
                for (LabOrderItem item : order.getOrderItems()) {
                        if (item.getStatus().equals(LabOrderItemStatusEnum.CANCELLED)) {
                                continue;
                        }
                        tests.put(item.getLabTest().getName(), item.getLabTest().getPrice());
                        total = total.add(item.getLabTest().getPrice());
                }

                // generate Invoice Item
                CreateInvoiceDto invoice = new CreateInvoiceDto();

                if (order.getAppointment() != null) {
                        invoice.setAppointmentId(order.getAppointment().getId());
                }
                invoice.setHospitalId(order.getHospital().getId());
                invoice.setPatientId(order.getPatient().getId());
                BigDecimal currentTotal = invoice.getInvoiceTotal() != null ? invoice.getInvoiceTotal()
                                : BigDecimal.ZERO;
                invoice.setInvoiceTotal(currentTotal.add(total));

                CreateInvoiceItemDto invoiceItem = new CreateInvoiceItemDto();
                invoiceItem.setInvoiceType(InvoiceType.LAB_TESTS_FEE);
                invoiceItem.setItemTotal(total);
                invoiceItem.setReferenceId(orderId);
                invoiceItem.getInvoiceDetails().put("LabOrderId", orderId);
                invoiceItem.getInvoiceDetails().put("Lab Tests", tests);
                invoiceItem.getInvoiceDetails().put("Order Date", order.getSubmittedAt());


                invoice.getItems().add(invoiceItem);

                invoiceService.createInvoice(invoice);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                (order.getPatient() != null ? order.getPatient().getUser().getId() : null),
                                "LAB_ORDER_INVOICE_GENERATED",
                                "You latest lab order's invoice has been generated. Please review and clear payment.");
                notificationService.createNotification(notifcation);

                return "Order Invoice generated and send to patient successfully.";
        }

        @Transactional
        public void confirmLabOrder(UUID orderId) {
                LabOrder order = labOrderRepository.findByIdAndNotCancelledOrCompleted(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                order.setStatus(LabOrderStatusEnum.IN_PROGRESS);
                order.setSubmittedAt(LocalDateTime.now());
                labOrderRepository.save(order);

                for (LabOrderItem item : order.getOrderItems()) {
                        if (labOrderItemRepository.findByIdAndNotCancelledOrCompleted(item.getId())
                                        .orElse(null) == null) {
                                continue;
                        }
                        item.setRequestedBy(userService.fetchCurrentUser());
                        item.setStatus(LabOrderItemStatusEnum.PENDING);
                        item.setRequestedAt(LocalDateTime.now());
                        labOrderItemRepository.save(item);
                }

                Map<String, BigDecimal> tests = new HashMap<>();
                BigDecimal total = BigDecimal.valueOf(0);
                for (LabOrderItem item : order.getOrderItems()) {
                        if (item.getStatus().equals(LabOrderItemStatusEnum.CANCELLED)) {
                                continue;
                        }
                        tests.put(item.getLabTest().getName(), item.getLabTest().getPrice());
                        total = total.add(item.getLabTest().getPrice());
                }

                CreateInvoiceItemDto invoiceItem = new CreateInvoiceItemDto();
                invoiceItem.setInvoiceType(InvoiceType.LAB_TESTS_FEE);
                invoiceItem.setItemTotal(total);
                invoiceItem.setReferenceId(orderId);
                invoiceItem.getInvoiceDetails().put("LabOrderId", orderId);
                invoiceItem.getInvoiceDetails().put("Lab Tests", tests);

                invoiceService.createInvoiceItem(order.getAppointment().getId(), invoiceItem);

        }

        public void scheduleLabTest(ScheduleLabTestDto request) {
                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(request.getItemId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));
                if (item.getScheduledDate() != null && item.getScheduledTime() != null
                                && item.getStatus().equals(LabOrderItemStatusEnum.NO_SHOW)) {
                        item.setStatus(LabOrderItemStatusEnum.RESCHEDULED);
                } else {
                        item.setStatus(LabOrderItemStatusEnum.SCHEDULED);
                }
                item.setScheduledDate(request.getScheduledDate());
                item.setScheduledTime(request.getScheduledTime());
                item.setLabInstructions(request.getLabInstructions());

                labOrderItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                (item.getLabOrder().getPatient().getUser() != null
                                                ? item.getLabOrder().getPatient().getUser().getId()
                                                : null),
                                "LAB TEST " + item.getStatus(),
                                "Your requested lab test is scheduled. Please check schedule details.");
                notificationService.createNotification(notifcation);

        }

        public List<LabTestRequestDetailsDto> getTestRequests(List<UUID> labIds) {

                List<LabOrderItem> requests = new ArrayList<>();

                for (UUID labId : labIds) {
                        List<LabOrderItem> list = labOrderItemRepository.findByLabAndNotCancelled(labId);
                        requests.addAll(list);
                }

                return requests.stream().map(request -> mapOrderItemToTestRequestDto(request)).toList();

        }

        public LabTestRequestDetailsDto mapOrderItemToTestRequestDto(LabOrderItem item) {

                var profile = item.getRequestedBy() != null ? userService.viewProfile(item.getRequestedBy().getId()) : null;

                Integer age = profile != null ? Period.between(profile.getDateOfBirth(), LocalDate.now()).getYears() : null;

                String fullname = profile != null ? profile.getFirstName() + " " + profile.getLastName() : null;

                return new LabTestRequestDetailsDto(
                                item.getId(),
                                item.getLabOrder().getId(),
                                item.getLabTest().getLab().getId(),
                                item.getLabTest().getId(),
                                item.getLabTest().getName(),
                                item.getLabTest().getPrice(),
                                item.getConductedBy() != null ? item.getConductedBy().getEmail() : null, // Safe check
                                item.getLabStaff() != null && item.getLabStaff().getUser() != null
                                                ? item.getLabStaff().getUser().getEmail()
                                                : null, // Safe check
                                item.getResultReportUrl(),
                                item.getRequestedAt(),
                                fullname,
                                age,
                                (item.getRequestedBy() != null ? item.getRequestedBy().getEmail() : null),
                                item.getScheduledDate(),
                                item.getScheduledTime(),
                                item.getLabInstructions(),
                                item.getStatus());

        }
}
