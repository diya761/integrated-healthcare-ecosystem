package com.healthcare.backend.laborder.service;

import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.common.storage.FileStorageService;
import com.healthcare.backend.common.storage.PdfFileValidator;
import com.healthcare.backend.ehr.entity.Ehr;
import com.healthcare.backend.ehr.repository.EhrRepository;
import com.healthcare.backend.invoice.service.InvoiceService;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;
import com.healthcare.backend.laborder.repository.LabOrderItemRepository;

import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.user.service.UserService;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.healthcare.backend.appointment.entity.Appointment;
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
import com.healthcare.backend.laboratory.entity.Laboratory;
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
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

import jakarta.transaction.Transactional;

@Service
public class LabOrderService {

        private final PdfFileValidator pdfFileValidator;
        private final FileStorageService fileStorageService;
        private final AppointmentRepository appointmentRepository;
        private final LaboratoryRepository laboratoryRepository;
        private final UserService userService;
        private final NotificationService notificationService;
        private final InvoiceService invoiceService;
        private final EhrRepository ehrRepository;
        private final LabOrderItemRepository labOrderItemRepository;
        private LabOrderRepository labOrderRepository;
        private HospitalJoinRepository hospitalJoinRepository;
        private LabTestRepository labTestRepository;
        private UserRepository userRepository;
        private HospitalRepository hospitalRepository;

        public LabOrderService(
                        LabOrderRepository labOrderRepository,
                        HospitalJoinRepository hospitalJoinRepository,
                        LabTestRepository labTestRepository,
                        UserRepository userRepository,
                        HospitalRepository hospitalRepository,
                        LabOrderItemRepository labOrderItemRepository,
                        EhrRepository ehrRepository, InvoiceService invoiceService,
                        NotificationService notificationService,
                        UserService userService, LaboratoryRepository laboratoryRepository,
                        AppointmentRepository appointmentRepository, PdfFileValidator pdfFileValidator,
                        FileStorageService fileStorageService
                ) {
                this.labOrderRepository = labOrderRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.labTestRepository = labTestRepository;
                this.userRepository = userRepository;
                this.hospitalRepository = hospitalRepository;
                this.labOrderItemRepository = labOrderItemRepository;
                this.ehrRepository = ehrRepository;
                this.invoiceService = invoiceService;
                this.notificationService = notificationService;
                this.userService = userService;
                this.laboratoryRepository = laboratoryRepository;
                this.appointmentRepository = appointmentRepository;
                this.pdfFileValidator = pdfFileValidator;
                this.fileStorageService = fileStorageService;
        }

        @Transactional
        @Auditable(action = "LAB_ORDER_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public LabOrderResponseDto createLabOrder(CreateLabOrderDto request) {
                List<LabOrderItem> items = new ArrayList<>();
                Users patient = userRepository.findByEmailAndEnabledTrue(request.getPatientEmail())
                                .orElse(null);
                

                boolean orderExists = true;
                LabOrder order = null;

                if (request.getLabId() == null) {
                        order = labOrderRepository.findByPatientAndStatus(patient, LabOrderStatusEnum.DRAFT)
                                        .orElse(null);
                } else {
                        order = labOrderRepository
                                        .findByPatientEmailAndCreatedByAndStatus(request.getPatientEmail(),
                                                        userService.fetchCurrentUser(),
                                                        LabOrderStatusEnum.DRAFT)
                                        .orElse(null);
                }

                if (order == null) {
                        order = new LabOrder();

                        if (request.getLabId() != null) {
                                Laboratory lab = laboratoryRepository.findById(request.getLabId()).orElse(null);
                                order.setLab(lab);
                        }
                        orderExists = false;
                } else {
                        items = order.getOrderItems();
                }

                order.setPatient(patient);
                
                boolean autoCreateEhr = false;

                if (request.getAppointmentId() != null) {
                        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                                        .orElseThrow(() -> new ResourceNotFoundException("No such appointment found."));

                        order.setAppointment(appointment);
                        order.setHospital(appointment.getHospital());
                }

                // patient is registered on platform but doesnt have appointment
                else if (patient != null) {
                        autoCreateEhr = true;
                }

                order.setPatientEmail(request.getPatientEmail());

                if (order.getTotalAmount() == null) {
                        order.setTotalAmount(BigDecimal.ZERO);
                }

                if (request.getLabId() != null) {
                        Laboratory lab = laboratoryRepository.findById(request.getLabId()).orElseThrow(
                                        () -> new ResourceNotFoundException("No such laboratory exists."));
                        order.setHospital(lab.getHospital());
                }

                BigDecimal additionalTotal = BigDecimal.ZERO;

                if (!request.getOrderItemsRequest().isEmpty()) {
                        for (CreateLabOrderItemDto dto : request.getOrderItemsRequest()) {
                                LabTest test = labTestRepository.findById(dto.getLabTestId())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "No such Lab test exists."));

                                LabOrderItem item = new LabOrderItem();
                                item.setLabOrder(order);
                                item.setLabTest(test);
                                item.setStatus(LabOrderItemStatusEnum.DRAFT);
                                additionalTotal = additionalTotal.add(item.getLabTest().getPrice());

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
                order.setTotalAmount(order.getTotalAmount().add(additionalTotal));

                LabOrder saved = labOrderRepository.save(order);

                // auto-create ehr for case 2
                if (autoCreateEhr && !orderExists) {
                        Ehr ehr = new Ehr();
                        ehr.setDiagnosis("Lab Order Create By Patient");
                        ehr.setLabOrder(saved);
                        ehr.setClinicalNotes("Auto-generated EHR for lab-order"
                                        + (saved.getCreatedBy() != null
                                                        ? " created by" + saved.getCreatedBy().getEmail()
                                                        : ""));

                        ehrRepository.save(ehr);
                }

                LabOrderResponseDto response = new LabOrderResponseDto(
                                saved.getId(),
                                (saved.getHospital() != null ? saved.getHospital().getName() : null),
                                (saved.getLab() != null ? saved.getLab().getName() : null),
                                (saved.getAppointment() != null ? saved.getAppointment().getId() : null),
                                saved.getTotalAmount(),
                                request.getPatientEmail(),
                                saved.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                item.getLabTest().getPrice(),
                                                item.getLabTest().getLab().getName(),
                                                item.getLabTest().getLab().getHospital().getName(),
                                                item.getLabTest().getLab().getHospital().getPhone(),
                                                item.getLabTest().getLab().getHospital().getEmail(),
                                                item.getLabTest().getLab().getHospital().getAddress(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                LabOrderItemStatusEnum.DRAFT,
                                                null,
                                                item.getScheduledDate(),
                                                item.getScheduledTime(),
                                                item.getLabInstructions())).toList(),
                                LabOrderStatusEnum.DRAFT,
                                order.getCreatedAt());

                return response;
        }

        public LabOrderResponseDto viewLabOrder(UUID labOrderId) {

                LabOrder order = labOrderRepository.findById(labOrderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such lab order found."));

                return new LabOrderResponseDto(
                                order.getId(),
                                (order.getHospital() != null ? order.getHospital().getName() : null),
                                (order.getLab() != null ? order.getLab().getName() : null),
                                (order.getAppointment() != null ? order.getAppointment().getId() : null),
                                order.getTotalAmount(),
                                order.getPatientEmail(),
                                order.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                item.getLabTest().getPrice(),
                                                item.getLabTest().getLab().getName(),
                                                item.getLabTest().getLab().getHospital().getName(),
                                                item.getLabTest().getLab().getHospital().getPhone(),
                                                item.getLabTest().getLab().getHospital().getEmail(),
                                                item.getLabTest().getLab().getHospital().getAddress(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                item.getStatus(),
                                                item.getResultReportUrl(),
                                                item.getScheduledDate(),
                                                item.getScheduledTime(),
                                                item.getLabInstructions())).toList(),
                                order.getStatus(),
                                order.getCreatedAt());

        }

        // only lab orders created by patient itself
        public LabOrderResponseDto viewDraftLabOrder(UUID createdById) {

                Users createdBy = userRepository.findByIdAndEnabledTrue(createdById)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found or inactive."));

                LabOrder order = labOrderRepository
                                .findByPatientEmailAndCreatedByAndStatus(createdBy.getEmail(), createdBy,
                                                LabOrderStatusEnum.DRAFT)
                                .orElse(null);

                if (order == null)
                        return null;

                return new LabOrderResponseDto(
                                order.getId(),
                                (order.getHospital() != null ? order.getHospital().getName() : null),
                                (order.getLab() != null ? order.getLab().getName() : null),
                                (order.getAppointment() != null ? order.getAppointment().getId() : null),
                                order.getTotalAmount(),
                                order.getPatientEmail(),
                                order.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                item.getLabTest().getPrice(),
                                                item.getLabTest().getLab().getName(),
                                                item.getLabTest().getLab().getHospital().getName(),
                                                item.getLabTest().getLab().getHospital().getPhone(),
                                                item.getLabTest().getLab().getHospital().getEmail(),
                                                item.getLabTest().getLab().getHospital().getAddress(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                item.getStatus(),
                                                item.getResultReportUrl(),
                                                item.getScheduledDate(),
                                                item.getScheduledTime(),
                                                item.getLabInstructions())).toList(),
                                order.getStatus(),
                                order.getCreatedAt());

        }

        public List<LabOrderResponseDto> viewPendingLabOrdersByStaff(UUID createdById) {

                Users createdBy = userRepository.findByIdAndEnabledTrue(createdById)
                                .orElseThrow(() -> new ResourceNotFoundException("User not found or inactive."));

                List<LabOrder> orders = labOrderRepository.findByCreatedByAndStatus(createdBy,
                                LabOrderStatusEnum.DRAFT);

                if (orders.isEmpty())
                        return null;

                return orders.stream().map(order -> new LabOrderResponseDto(
                                order.getId(),
                                (order.getHospital() != null ? order.getHospital().getName() : null),
                                (order.getLab() != null ? order.getLab().getName() : null),
                                (order.getAppointment() != null ? order.getAppointment().getId() : null),
                                order.getTotalAmount(),
                                order.getPatientEmail(),
                                order.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                item.getLabTest().getPrice(),
                                                item.getLabTest().getLab().getName(),
                                                item.getLabTest().getLab().getHospital().getName(),
                                                item.getLabTest().getLab().getHospital().getPhone(),
                                                item.getLabTest().getLab().getHospital().getEmail(),
                                                item.getLabTest().getLab().getHospital().getAddress(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                item.getStatus(),
                                                item.getResultReportUrl(),
                                                item.getScheduledDate(),
                                                item.getScheduledTime(),
                                                item.getLabInstructions())).toList(),
                                order.getStatus(),
                                order.getCreatedAt()))
                                .toList();

        }

        public List<LabOrderResponseDto> viewAllHospitalLabOrder(UUID hospitalId) {

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active hospital exists."));

                List<LabOrder> orders = labOrderRepository.findByHospital(hospital);

                return orders.stream().map(order -> new LabOrderResponseDto(
                                order.getId(),
                                (order.getHospital() != null ? order.getHospital().getName() : null),
                                (order.getLab() != null ? order.getLab().getName() : null),
                                (order.getAppointment() != null ? order.getAppointment().getId() : null),
                                order.getTotalAmount(),
                                order.getPatientEmail(),
                                order.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                item.getLabTest().getPrice(),
                                                item.getLabTest().getLab().getName(),
                                                item.getLabTest().getLab().getHospital().getName(),
                                                item.getLabTest().getLab().getHospital().getPhone(),
                                                item.getLabTest().getLab().getHospital().getEmail(),
                                                item.getLabTest().getLab().getHospital().getAddress(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                item.getStatus(),
                                                item.getResultReportUrl(),
                                                item.getScheduledDate(),
                                                item.getScheduledTime(),
                                                item.getLabInstructions())).toList(),
                                order.getStatus(),
                                order.getCreatedAt()))
                                .toList();
        }

        public List<LabOrderResponseDto> viewPatientAllLabOrder(UUID patientId) {

                Users patient = userRepository.findByIdAndEnabledTrue(patientId)
                                .orElseThrow(() -> new ResourceNotFoundException("Patient not found or inactive."));

                List<LabOrder> orders = labOrderRepository.findByPatientAndStatusNot(patient, LabOrderStatusEnum.DRAFT);

                return orders.stream().map(order -> new LabOrderResponseDto(
                                order.getId(),
                                (order.getHospital() != null ? order.getHospital().getName() : null),
                                (order.getLab() != null ? order.getLab().getName() : null),
                                (order.getAppointment() != null ? order.getAppointment().getId() : null),
                                order.getTotalAmount(),
                                order.getPatientEmail(),
                                order.getOrderItems().stream().map(item -> new LabOrderItemResponseDto(
                                                item.getId(),
                                                item.getLabOrder().getId(),
                                                item.getLabTest().getName(),
                                                item.getLabTest().getPrice(),
                                                item.getLabTest().getLab().getName(),
                                                item.getLabTest().getLab().getHospital().getName(),
                                                item.getLabTest().getLab().getHospital().getPhone(),
                                                item.getLabTest().getLab().getHospital().getEmail(),
                                                item.getLabTest().getLab().getHospital().getAddress(),
                                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail()
                                                                : null),
                                                item.getStatus(),
                                                item.getResultReportUrl(),
                                                item.getScheduledDate(),
                                                item.getScheduledTime(),
                                                item.getLabInstructions())).toList(),
                                order.getStatus(),
                                order.getCreatedAt()))
                                .toList();
        }

        public LabOrderItemResponseDto viewLabOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                return new LabOrderItemResponseDto(
                                item.getId(),
                                item.getLabOrder().getId(),
                                item.getLabTest().getName(),
                                item.getLabTest().getPrice(),
                                item.getLabTest().getLab().getName(),
                                item.getLabTest().getLab().getHospital().getName(),
                                item.getLabTest().getLab().getHospital().getPhone(),
                                item.getLabTest().getLab().getHospital().getEmail(),
                                item.getLabTest().getLab().getHospital().getAddress(),
                                (item.getLabStaff() != null ? item.getLabStaff().getUser().getEmail() : null),
                                item.getStatus(),
                                item.getResultReportUrl(),
                                item.getScheduledDate(),
                                item.getScheduledTime(),
                                item.getLabInstructions());
        }

        @Auditable(action = "LAB_ORDER_ITEM_MARKED_IN_PROGRESS", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String markInProgressOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                item.setStatus(LabOrderItemStatusEnum.IN_PROGRESS);
                labOrderItemRepository.save(item);

                if (item.getLabOrder().getPatient() != null) {

                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        item.getLabOrder().getPatient().getId(),
                                        "LAB TEST IN PROGRESS",
                                        "Your lab test is in progress.");
                        notificationService.createNotification(notifcation);
                }
                return "Status changed to IN_PROGRESS successfully.";
        }

        @Auditable(action = "LAB_ORDER_ITEM_NO_SHOW", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String markNoShowOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                item.setStatus(LabOrderItemStatusEnum.NO_SHOW);
                labOrderItemRepository.save(item);

                if (item.getLabOrder().getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        item.getLabOrder().getPatient().getId(),
                                        "NO SHOW FOR LAB TEST",
                                        "You were not present for your lab test. Kindly request reschedule.");
                        notificationService.createNotification(notifcation);
                }
                return "Status changed to NO_SHOW successfully.";
        }

        @Transactional
        @Auditable(action = "LAB_ORDER_ITEM_REMOVED", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String removeOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                LabOrder order = item.getLabOrder();

                order.setTotalAmount(order.getTotalAmount().subtract(item.getLabTest().getPrice()));
                order.getOrderItems().remove(item);
                labOrderRepository.save(order);
                labOrderItemRepository.deleteById(itemId);

                return "Status changed to removed successfully.";
        }

        @Auditable(action = "LAB_ORDER_DELETED", entityType = "LAB_ORDER", entityId = "#orderId")
        public void deleteLabOrder(UUID orderId) {

                labOrderRepository.deleteById(orderId);
        }

        @Auditable(action = "LAB_ORDER_ITEM_CANCELLED", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String cancelOrderItem(UUID itemId) {

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                item.setStatus(LabOrderItemStatusEnum.CANCELLED);
                labOrderItemRepository.save(item);

                if (item.getLabOrder().getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        item.getLabOrder().getPatient().getId(),
                                        "LAB_ORDER_ITEM_CANCELLED",
                                        "Your lab order item is cancelled.");
                        notificationService.createNotification(notifcation);
                }
                return "Status changed to cancelled successfully.";
        }

        @Transactional 
        public String uploadLabResult(UUID itemId, MultipartFile file){

                pdfFileValidator.validate(file);

                LabOrderItem item = labOrderItemRepository.findByIdAndNotCancelledOrCompleted(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                String objectKey = "lab-reports/" + itemId + "/" + UUID.randomUUID() + ".pdf";

                try{
                        fileStorageService.upload(
                                file.getInputStream(),
                                file.getSize(),
                                file.getContentType(),
                                objectKey
                        );
                }catch(IOException e){
                        throw new RuntimeException("Failed to upload lab report: ", e);
                }

                try {
                        return addResults(item, objectKey);
                } catch (RuntimeException e) {
                        
                        // If db processing fails, remove uploaded file
                        try {
                                fileStorageService.delete(objectKey);
                        } catch (RuntimeException deleteException) {
                                e.addSuppressed(deleteException);
                        }
                        throw e;
                }
        }

        @Transactional 
        @Auditable(action = "LAB_ORDER_ITEM_RESULTS_ADDED", entityType = "LAB_ORDER_ITEM", entityId = "#itemId")
        public String addResults(LabOrderItem item, String url) {

                item.setResultReportUrl(url);
                item.setStatus(LabOrderItemStatusEnum.COMPLETED);

                labOrderItemRepository.save(item);

                LabOrder order = item.getLabOrder();

                if (order.getOrderItems().stream()
                                .allMatch(i -> i.getStatus().equals(LabOrderItemStatusEnum.COMPLETED) || i.getStatus().equals(LabOrderItemStatusEnum.CANCELLED))) {

                        order.setStatus(LabOrderStatusEnum.COMPLETED);
                } else {
                        order.setStatus(LabOrderStatusEnum.IN_PROGRESS);
                }

                labOrderRepository.save(order);

                if (item.getLabOrder().getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        item.getLabOrder().getPatient().getId(),
                                        "LAB_TEST_RESULT_UPLOADED",
                                        "Result Report has been uploaded for your lab test: "
                                                        + item.getLabTest().getName());
                        notificationService.createNotification(notifcation);
                }
                return "Successfully added results to Lab Test: " + item.getLabTest().getName();
        }


        public String getLabResultSignedUrl(UUID itemId){

                LabOrderItem item = labOrderItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item found."));

                String objectKey = item.getResultReportUrl();

                if(objectKey == null || objectKey.isBlank()){
                        throw new ResourceNotFoundException("Lab Report is not available.");
                }

                return fileStorageService.generateSignedUrl(objectKey, Duration.ofSeconds(60));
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

                if (order.getPatient() != null) {
                        // generate Invoice Item
                        CreateInvoiceDto invoice = new CreateInvoiceDto();

                        if (order.getAppointment() != null) {
                                invoice.setAppointmentId(order.getAppointment().getId());
                        }
                        invoice.setHospitalId((order.getHospital() != null ? order.getHospital().getId() : null));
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
                                        order.getPatient().getId(),
                                        "LAB_ORDER_INVOICE_GENERATED",
                                        "You latest lab order's invoice has been generated. Please review and clear payment.");
                        notificationService.createNotification(notifcation);
                }
                return "Order Invoice generated and send to patient successfully.";
        }

        @Transactional
        public void confirmLabOrder(UUID orderId) {
                LabOrder order = labOrderRepository.findByIdAndNotCancelledOrCompleted(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));
                order.setStatus(LabOrderStatusEnum.PENDING);
                order.setSubmittedAt(LocalDateTime.now());

                for (LabOrderItem item : order.getOrderItems()) {
                        if (labOrderItemRepository.findByIdAndNotCancelledOrCompleted(item.getId())
                                        .orElse(null) == null) {
                                continue;
                        }
                        item.setRequestedBy(userService.fetchCurrentUser());
                        item.setStatus(LabOrderItemStatusEnum.PENDING);
                        item.setRequestedAt(LocalDateTime.now());
                }
                labOrderRepository.save(order);

                Map<String, BigDecimal> tests = new HashMap<>();
                BigDecimal total = BigDecimal.valueOf(0);
                for (LabOrderItem item : order.getOrderItems()) {
                        if (item.getStatus().equals(LabOrderItemStatusEnum.CANCELLED)) {
                                continue;
                        }
                        tests.put(item.getLabTest().getName(), item.getLabTest().getPrice());
                        total = total.add(item.getLabTest().getPrice());
                }

                if (order.getAppointment() != null) {

                        CreateInvoiceItemDto invoiceItem = new CreateInvoiceItemDto();
                        invoiceItem.setInvoiceType(InvoiceType.LAB_TESTS_FEE);
                        invoiceItem.setItemTotal(total);
                        invoiceItem.setReferenceId(orderId);
                        invoiceItem.getInvoiceDetails().put("LabOrderId", orderId);
                        invoiceItem.getInvoiceDetails().put("Lab Tests", tests);

                        invoiceService.createInvoiceItem(order.getAppointment().getId(), invoiceItem);
                } else {

                        if (order.getPatient() != null) {

                                generateInvoice(orderId);

                                CreateNotificationDto notifcation = new CreateNotificationDto(
                                                order.getPatient().getId(),
                                                "LAB_ORDER_CREATED",
                                                "A lab order has been created for you.");

                                notificationService.createNotification(notifcation);

                        }
                }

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

                item.getLabOrder().setStatus(LabOrderStatusEnum.IN_PROGRESS);

                labOrderItemRepository.save(item);

                if (item.getLabOrder().getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        item.getLabOrder().getPatient().getId(),
                                        "LAB TEST " + item.getStatus(),
                                        "Your requested lab test is scheduled. Please check schedule details.");
                        notificationService.createNotification(notifcation);
                }
                // email to patientEmail
        }

        public List<LabTestRequestDetailsDto> getTestRequests(List<UUID> labIds) {

                List<LabOrderItem> requests = new ArrayList<>();

                for (UUID labId : labIds) {
                        List<LabOrderItem> list = labOrderItemRepository.findByLabAndNotCancelledAndNotDraft(labId);
                        requests.addAll(list);
                }

                return requests.stream().map(request -> mapOrderItemToTestRequestDto(request)).toList();

        }

        public LabTestRequestDetailsDto mapOrderItemToTestRequestDto(LabOrderItem item) {

                var profile = item.getRequestedBy() != null ? userService.viewProfile(item.getRequestedBy().getId())
                                : null;

                Integer age = profile != null ? Period.between(profile.getDateOfBirth(), LocalDate.now()).getYears()
                                : null;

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
                                item.getLabOrder().getPatientEmail(),
                                item.getScheduledDate(),
                                item.getScheduledTime(),
                                item.getLabInstructions(),
                                item.getStatus());

        }
}
