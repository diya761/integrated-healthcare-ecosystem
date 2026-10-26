package com.healthcare.backend.pharmacyorder.service;

import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.invoice.dto.CreateInvoiceDto;
import com.healthcare.backend.invoice.dto.CreateInvoiceItemDto;
import com.healthcare.backend.invoice.dto.InvoiceResponseDto;
import com.healthcare.backend.invoice.entity.Invoice;
import com.healthcare.backend.invoice.enums.InvoiceType;
import com.healthcare.backend.invoice.repository.InvoiceRepository;
import com.healthcare.backend.invoice.service.InvoiceService;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.pharmacy.repository.PharmacyInventoryItemRepository;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;
import com.healthcare.backend.prescription.entity.Prescription;
import com.healthcare.backend.prescription.entity.PrescriptionItem;
import com.healthcare.backend.prescription.repository.PrescriptionItemRepository;
import com.healthcare.backend.prescription.repository.PrescriptionRepository;
import com.healthcare.backend.role.entity.Role;
import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;

import com.healthcare.backend.user.repository.UserRepository;

import com.healthcare.backend.user.service.UserService;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.InsufficientStockException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;
import com.healthcare.backend.pharmacyorder.dto.CreatePharmacyOrderDto;
import com.healthcare.backend.pharmacyorder.dto.CreatePharmacyOrderItemDto;
import com.healthcare.backend.pharmacyorder.dto.CreatePrescriptionOrderDto;
import com.healthcare.backend.pharmacyorder.dto.PharmacyOrderItemResponseDto;
import com.healthcare.backend.pharmacyorder.dto.PharmacyOrderResponseDto;
import com.healthcare.backend.pharmacyorder.entity.PharmacyOrder;
import com.healthcare.backend.pharmacyorder.entity.PharmacyOrderItem;
import com.healthcare.backend.pharmacyorder.enums.ItemStatusEnum;
import com.healthcare.backend.pharmacyorder.enums.OrderStatusEnum;
import com.healthcare.backend.pharmacyorder.repository.PharmacyOrderItemRepository;
import com.healthcare.backend.pharmacyorder.repository.PharmacyOrderRepository;

@Service
public class PharmacyOrderService {

        private final UserService userService;
        private final InvoiceRepository invoiceRepository;
        private final NotificationService notificationService;
        private final InvoiceService invoiceService;
        private final PharmacyInventoryItemRepository pharmacyInventoryItemRepository;
        private final PrescriptionItemRepository prescriptionItemRepository;
        private final HospitalRepository hospitalRepository;
        private final UserRepository userRepository;
        private final RoleRepository roleRepository;
        private final HospitalJoinRepository hospitalJoinRepository;
        private final PharmacyRepository pharmacyRepository;
        private final PrescriptionRepository prescriptionRepository;
        private PharmacyOrderRepository pharmacyOrderRepository;
        private PharmacyOrderItemRepository pharmacyOrderItemRepository;

        public PharmacyOrderService(
                        PharmacyOrderRepository pharmacyOrderRepository,
                        PharmacyOrderItemRepository pharmacyOrderItemRepository,
                        PrescriptionRepository prescriptionRepository,
                        PharmacyRepository pharmacyRepository, HospitalJoinRepository hospitalJoinRepository,
                        RoleRepository roleRepository, UserRepository userRepository,
                        HospitalRepository hospitalRepository,
                        PrescriptionItemRepository prescriptionItemRepository,
                        PharmacyInventoryItemRepository pharmacyInventoryItemRepository,
                        InvoiceService invoiceService, NotificationService notificationService,
                        InvoiceRepository invoiceRepository, UserService userService) {
                this.pharmacyOrderRepository = pharmacyOrderRepository;
                this.pharmacyOrderItemRepository = pharmacyOrderItemRepository;
                this.prescriptionRepository = prescriptionRepository;
                this.pharmacyRepository = pharmacyRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.roleRepository = roleRepository;
                this.userRepository = userRepository;
                this.hospitalRepository = hospitalRepository;
                this.prescriptionItemRepository = prescriptionItemRepository;
                this.pharmacyInventoryItemRepository = pharmacyInventoryItemRepository;
                this.invoiceService = invoiceService;
                this.notificationService = notificationService;
                this.invoiceRepository = invoiceRepository;
                this.userService = userService;
        }

        @Auditable(action = "PHARMACY_ORDER_CREATED", entityType = "PHARMACY", entityId = "#request.pharmacyId")
        public PharmacyOrderResponseDto createOrder(CreatePharmacyOrderDto request) {

                Pharmacy pharmacy = pharmacyRepository.findById(request.getPharmacyId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                Hospital hospital = hospitalRepository
                                .findByIdAndStatus(pharmacy.getHospital().getId(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active hospital exists."));

                PharmacyOrder order = new PharmacyOrder();
                order.setPharmacy(pharmacy);
                order.setOrderStatus(OrderStatusEnum.PENDING);
                order.setCreatedBy(userService.fetchCurrentUser());

                // case 1: patient has appointment and prescription
                if (request.getPrescriptionId() != null) {

                        Prescription prescription = prescriptionRepository.findById(request.getPrescriptionId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such prescription exists."));

                        order.setPrescription(prescription);

                        order.setPatient(prescription.getAppointment().getPatient().getUser());

                        List<PharmacyOrderItem> items = new ArrayList<>();

                        if (!request.getItems().isEmpty()) {

                                for (CreatePharmacyOrderItemDto item : request.getItems()) {

                                        PharmacyOrderItem newItem = new PharmacyOrderItem();

                                        PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                                                        .findById(item.getDispensedMedicineId())
                                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                                        "No item exists in pharmacy inventory."));

                                        if (item.isHasPrescription()) {

                                                PrescriptionItem prescriptionItem = prescriptionItemRepository
                                                                .findById(item.getPrescriptionItemId())
                                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                                "No such prescription exists."));

                                                newItem.setHasPrescription(true);
                                                newItem.setPrescriptionItem(prescriptionItem);
                                        } else {
                                                item.setHasPrescription(false);
                                        }
                                        newItem.setDispensedMedicine(inventoryItem);

                                        if (inventoryItem.getStockQuantity() >= item.getDispensedQuantity()) {
                                                newItem.setDispensedQuantity(item.getDispensedQuantity());
                                        } else {
                                                throw new InsufficientStockException(
                                                                "Enough medicine stock not available in pharmacy inventory.");
                                        }
                                        newItem.setPharmacyOrder(order);

                                        items.add(pharmacyOrderItemRepository.save(newItem));

                                        Long quantityLeft = inventoryItem.getStockQuantity()
                                                        - newItem.getDispensedQuantity();
                                        inventoryItem.setStockQuantity(quantityLeft);

                                        // if inventory item restock needed
                                        if (quantityLeft <= inventoryItem.getRestockIndicatorLevel()) {

                                                Role role = roleRepository
                                                                .findByNameAndHospitalAndActiveTrue(
                                                                                "ROLE_PHARMACY_MANAGER", hospital)
                                                                .orElse(null);

                                                List<HospitalUsersIdentity> users = hospitalJoinRepository
                                                                .findByRoleAndPharmaciesContaining(role,
                                                                                pharmacy);

                                                for (HospitalUsersIdentity user : users) {
                                                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                                                        user.getUser().getId(),
                                                                        "INVENTORY_ITEM_NEEDS_TO_BE_RESTOCKED",
                                                                        "Pharmacy: " + pharmacy.getName()
                                                                                        + " needs inventory item: "
                                                                                        + inventoryItem.getMedicine()
                                                                                                        .getGenericName()
                                                                                        + "to be restocked.");
                                                        notificationService.createNotification(notifcation);
                                                }
                                        }
                                        pharmacyInventoryItemRepository.save(inventoryItem);
                                }
                        }
                        order.setItems(items);

                        if (request.getAdditionalWalkInDetails() != null) {
                                order.setAdditionalWalkInDetails(request.getAdditionalWalkInDetails());
                        }
                }

                else {
                        // case 2: when patient is registered on platform but has no prescription
                        if (request.getPatientEmail() != null) {
                                Users user = userRepository.findByEmailAndEnabledTrue(request.getPatientEmail())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "No such user exists in system."));

                                order.setPatient(user);

                        }

                        List<PharmacyOrderItem> items = new ArrayList<>();

                        if (!request.getItems().isEmpty()) {

                                for (CreatePharmacyOrderItemDto item : request.getItems()) {

                                        PharmacyOrderItem newItem = new PharmacyOrderItem();

                                        PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                                                        .findById(item.getDispensedMedicineId())
                                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                                        "No item exists in pharmacy inventory."));

                                        item.setHasPrescription(false);
                                        newItem.setDispensedMedicine(inventoryItem);
                                        if (inventoryItem.getStockQuantity() >= item.getDispensedQuantity()) {
                                                newItem.setDispensedQuantity(item.getDispensedQuantity());
                                        } else {
                                                throw new InsufficientStockException(
                                                                "Enough medicine stock not available in pharmacy inventory.");
                                        }
                                        newItem.setPharmacyOrder(order);

                                        items.add(pharmacyOrderItemRepository.save(newItem));

                                        Long quantityLeft = inventoryItem.getStockQuantity()
                                                        - newItem.getDispensedQuantity();
                                        inventoryItem.setStockQuantity(quantityLeft);

                                        // if inventory item restock needed
                                        if (quantityLeft <= inventoryItem.getRestockIndicatorLevel()) {

                                                Role role = roleRepository
                                                                .findByNameAndHospitalAndActiveTrue(
                                                                                "ROLE_PHARMACY_MANAGER", hospital)
                                                                .orElse(null);

                                                List<HospitalUsersIdentity> users = hospitalJoinRepository
                                                                .findByRoleAndPharmaciesContaining(role,
                                                                                pharmacy);

                                                for (HospitalUsersIdentity user : users) {
                                                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                                                        user.getUser().getId(),
                                                                        "INVENTORY_ITEM_NEEDS_TO_BE_RESTOCKED",
                                                                        "Pharmacy: " + pharmacy.getName()
                                                                                        + " needs inventory item: "
                                                                                        + inventoryItem.getMedicine()
                                                                                                        .getGenericName()
                                                                                        + "to be restocked.");
                                                        notificationService.createNotification(notifcation);
                                                }
                                        }
                                }
                        }
                        order.setItems(items);

                        // case 3: patient is not registered on platform
                        if (request.getAdditionalWalkInDetails() != null) {
                                order.setAdditionalWalkInDetails(request.getAdditionalWalkInDetails());
                        }
                }

                PharmacyOrder saved = pharmacyOrderRepository.save(order);

                if (saved.getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        saved.getPatient().getId(),
                                        "PHARMACY_ORDER_CREATED",
                                        "A pharmacy order has been created for you.");

                        notificationService.createNotification(notifcation);
                }

                return new PharmacyOrderResponseDto(
                                saved.getId(),
                                saved.getPharmacy().getHospital().getName(),
                                saved.getPharmacy().getName(),
                                (saved.getPatient() != null ? saved.getPatient().getEmail() : null),
                                (saved.getPrescription() != null ? saved.getPrescription().getId() : null),
                                saved.getCreatedBy().getId(),
                                saved.getItems().stream().map(item -> new PharmacyOrderItemResponseDto(
                                                item.getId(),
                                                (item.getPrescriptionItem() != null ? item.getPrescriptionItem().getId()
                                                                : null),
                                                item.getPharmacy().getId(),
                                                item.getPharmacy().getName(),
                                                item.getPharmacy().getPhoneNumber(),
                                                item.getPharmacy().getEmail(),
                                                item.getDispensedMedicine().getMedicine().getGenericName(),
                                                item.getDispensedMedicine().getUnitPrice(),
                                                item.getDispensedQuantity(),
                                                item.getRequestedQuantity(),
                                                item.isHasPrescription())).toList(),
                                saved.getAdditionalWalkInDetails(),
                                saved.getCreatedAt());
        }

        public PharmacyOrderResponseDto viewOrder(UUID orderId) {

                PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                return new PharmacyOrderResponseDto(
                                order.getId(),
                                order.getPharmacy().getHospital().getName(),
                                order.getPharmacy().getName(),
                                (order.getPatient() != null ? order.getPatient().getEmail() : null),
                                (order.getPrescription() != null ? order.getPrescription().getId() : null),
                                order.getCreatedBy().getId(),
                                order.getItems().stream().map(item -> new PharmacyOrderItemResponseDto(
                                                item.getId(),
                                                (item.getPrescriptionItem() != null ? item.getPrescriptionItem().getId()
                                                                : null),
                                                item.getPharmacy().getId(),
                                                item.getPharmacy().getName(),
                                                item.getPharmacy().getPhoneNumber(),
                                                item.getPharmacy().getEmail(),
                                                item.getDispensedMedicine().getMedicine().getGenericName(),
                                                item.getDispensedMedicine().getUnitPrice(),
                                                item.getDispensedQuantity(),
                                                item.getRequestedQuantity(),
                                                item.isHasPrescription())).toList(),
                                order.getAdditionalWalkInDetails(),
                                order.getCreatedAt());
        }

        public List<PharmacyOrderResponseDto> viewAllOrders(UUID pharmacyId) {

                Pharmacy pharmacy = pharmacyRepository.findById(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                List<PharmacyOrder> orders = pharmacyOrderRepository.findByPharmacy(pharmacy);

                return orders.stream().map(order -> new PharmacyOrderResponseDto(
                                order.getId(),
                                order.getPharmacy().getHospital().getName(),
                                order.getPharmacy().getName(),
                                (order.getPatient() != null ? order.getPatient().getEmail() : null),
                                (order.getPrescription() != null ? order.getPrescription().getId() : null),
                                order.getCreatedBy().getId(),
                                order.getItems().stream().map(item -> new PharmacyOrderItemResponseDto(
                                                item.getId(),
                                                (item.getPrescriptionItem() != null ? item.getPrescriptionItem().getId()
                                                                : null),
                                                item.getPharmacy().getId(),
                                                item.getPharmacy().getName(),
                                                item.getPharmacy().getPhoneNumber(),
                                                item.getPharmacy().getEmail(),
                                                item.getDispensedMedicine().getMedicine().getGenericName(),
                                                item.getDispensedMedicine().getUnitPrice(),
                                                item.getDispensedQuantity(),
                                                item.getRequestedQuantity(),
                                                item.isHasPrescription())).toList(),
                                order.getAdditionalWalkInDetails(),
                                order.getCreatedAt())).toList();
        }

        @Auditable(action = "PHARMACY_ORDER_ITEM_ADDED", entityType = "PHARMACY_ORDER", entityId = "#orderId")
        public PharmacyOrderItemResponseDto addItem(UUID orderId, CreatePharmacyOrderItemDto request) {

                PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                PharmacyOrderItem item = new PharmacyOrderItem();
                item.setPharmacyOrder(order);
                if (request.getPrescriptionItemId() != null) {
                        PrescriptionItem prescriptionItem = prescriptionItemRepository
                                        .findById(request.getPrescriptionItemId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such prescription exists."));

                        item.setPrescriptionItem(prescriptionItem);
                }
                ;
                PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                                .findById(request.getDispensedMedicineId())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "No item exists in pharmacy inventory."));

                item.setDispensedMedicine(inventoryItem);
                if (inventoryItem.getStockQuantity() >= request.getDispensedQuantity()) {
                        item.setDispensedQuantity(request.getDispensedQuantity());
                } else {
                        throw new InsufficientStockException(
                                        "Enough medicine stock not available in pharmacy inventory.");
                }
                item.setHasPrescription(request.isHasPrescription());

                Long quantityLeft = inventoryItem.getStockQuantity()
                                - item.getDispensedQuantity();
                inventoryItem.setStockQuantity(quantityLeft);

                // if inventory item restock needed
                if (quantityLeft <= inventoryItem.getRestockIndicatorLevel()) {

                        Role role = roleRepository
                                        .findByNameAndHospitalAndActiveTrue(
                                                        "ROLE_PHARMACY_MANAGER", order.getPharmacy().getHospital())
                                        .orElse(null);

                        List<HospitalUsersIdentity> users = hospitalJoinRepository
                                        .findByRoleAndPharmaciesContaining(role,
                                                        order.getPharmacy());

                        for (HospitalUsersIdentity user : users) {
                                CreateNotificationDto notifcation = new CreateNotificationDto(
                                                user.getUser().getId(),
                                                "INVENTORY_ITEM_NEEDS_TO_BE_RESTOCKED",
                                                "Pharmacy: " + order.getPharmacy().getName()
                                                                + " needs inventory item: "
                                                                + inventoryItem.getMedicine()
                                                                                .getGenericName()
                                                                + "to be restocked.");
                                notificationService.createNotification(notifcation);
                        }
                }

                PharmacyOrderItem saved = pharmacyOrderItemRepository.save(item);
                order.getItems().add(saved);
                pharmacyOrderRepository.save(order);

                return new PharmacyOrderItemResponseDto(
                                saved.getId(),
                                (saved.getPrescriptionItem() != null ? saved.getPrescriptionItem().getId() : null),
                                saved.getPharmacy().getId(),
                                saved.getPharmacy().getName(),
                                saved.getPharmacy().getPhoneNumber(),
                                saved.getPharmacy().getEmail(),
                                saved.getDispensedMedicine().getMedicine().getGenericName(),
                                saved.getDispensedMedicine().getUnitPrice(),
                                saved.getDispensedQuantity(),
                                saved.getRequestedQuantity(),
                                saved.isHasPrescription());

        }

        @Auditable(action = "PHARMACY_ORDER_ITEM_EDITED", entityType = "PHARMACY_ORDER_ITEM", entityId = "#itemId")
        public PharmacyOrderItemResponseDto editItem(UUID itemId, CreatePharmacyOrderItemDto request) {

                PharmacyOrderItem item = pharmacyOrderItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item exists"));

                if (request.getPrescriptionItemId() != null) {
                        PrescriptionItem prescriptionItem = prescriptionItemRepository
                                        .findById(request.getPrescriptionItemId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such prescription exists."));

                        item.setPrescriptionItem(prescriptionItem);
                }

                PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                                .findById(request.getDispensedMedicineId())
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "No item exists in pharmacy inventory."));

                item.setDispensedMedicine(inventoryItem);
                item.setDispensedQuantity(request.getDispensedQuantity());
                item.setHasPrescription(request.isHasPrescription());

                PharmacyOrderItem saved = pharmacyOrderItemRepository.save(item);

                return new PharmacyOrderItemResponseDto(
                                saved.getId(),
                                (saved.getPrescriptionItem() != null ? saved.getPrescriptionItem().getId() : null),
                                saved.getPharmacy().getId(),
                                saved.getPharmacy().getName(),
                                saved.getPharmacy().getPhoneNumber(),
                                saved.getPharmacy().getEmail(),
                                saved.getDispensedMedicine().getMedicine().getGenericName(),
                                saved.getDispensedMedicine().getUnitPrice(),
                                saved.getDispensedQuantity(),
                                saved.getRequestedQuantity(),
                                saved.isHasPrescription());
        }

        @Auditable(action = "PHARMACY_ORDER_ITEM_REMOVED", entityType = "PHARMACY_ORDER_ITEM", entityId = "#itemId")
        public String removeItem(UUID itemId) {
                PharmacyOrderItem item = pharmacyOrderItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item exists"));

                PharmacyOrder order = item.getPharmacyOrder();

                order.getItems().remove(item);
                pharmacyOrderRepository.save(order);

                pharmacyOrderItemRepository.delete(item);

                return "Pharmacy Order Item deleted Successfully";
        }

        @Auditable(action = "PHARMACY_ORDER_CANCELLED", entityType = "PHARMACY_ORDER", entityId = "#orderId")
        public String cancelOrder(UUID orderId) {
                PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                order.setOrderStatus(OrderStatusEnum.CANCELLED);

                return "Pharmacy Order cancelled successfully.";
        }

        @Auditable(action = "PHARMACY_ORDER_COMPLETED", entityType = "PHARMACY_ORDER", entityId = "#orderId")
        public String completeOrder(UUID orderId) {
                PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                order.setOrderStatus(OrderStatusEnum.COMPLETED);

                if (order.getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        order.getPatient().getId(),
                                        "PHARMACY_ORDER_COMPLETED",
                                        "Your pharmacy order is completed.");

                        notificationService.createNotification(notifcation);
                }

                return "Pharmacy Order completed successfully.";
        }

        @Auditable(action = "PHARMACY_ORDER_INVOICE_GENERATED", entityType = "PHARMACY_ORDER", entityId = "#orderId")
        public String generateInvoice(UUID orderId) {
                PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                Map<String, String> items = new HashMap<>();

                BigDecimal total = BigDecimal.valueOf(0);
                for (PharmacyOrderItem item : order.getItems()) {

                        items.put(item.getDispensedMedicine().getMedicine().getGenericName(),
                                        item.getDispensedQuantity() + "*" + item.getDispensedMedicine().getUnitPrice());
                        total = total.add(item.getDispensedMedicine().getUnitPrice()
                                        .multiply(BigDecimal.valueOf(item.getDispensedQuantity())));
                }

                // generate Invoice Item
                CreateInvoiceDto invoice = new CreateInvoiceDto();

                if (order.getPrescription() != null) {
                        invoice.setAppointmentId(order.getPrescription().getAppointment().getId());
                }
                invoice.setHospitalId(order.getPharmacy().getHospital().getId());
                invoice.setPatientId(order.getPatient().getId());
                invoice.setInvoiceTotal(invoice.getInvoiceTotal()
                                .add(total));

                CreateInvoiceItemDto invoiceItem = new CreateInvoiceItemDto();
                invoiceItem.setInvoiceType(InvoiceType.PHARMACY_ORDER_FEE);
                invoiceItem.setItemTotal(total);
                invoiceItem.setReferenceId(orderId);
                invoiceItem.getInvoiceDetails().put("Pharmacy OrderId", orderId);
                invoiceItem.getInvoiceDetails().put("Order Items", items);
                invoiceItem.getInvoiceDetails().put("Order Date", order.getCreatedAt());

                invoice.getItems().add(invoiceItem);

                invoiceService.createInvoice(invoice);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                (order.getPatient() != null ? order.getPatient().getId() : null),
                                "LAB_ORDER_INVOICE_GENERATED",
                                "You latest lab order's invoice has been generated. Please review and clear payment.");
                notificationService.createNotification(notifcation);

                return "Order Invoice generated and send to patient successfully.";
        }

        @Auditable(action = "PHARMACY_PRESCRIPTION_ORDER_CREATED", entityType = "PHARMACY")
        public void createPrescriptionOrder(CreatePrescriptionOrderDto request) {

                Prescription prescription = prescriptionRepository.findById(request.getPrescriptionId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription exists"));

                Users patient = userRepository.findByIdAndEnabledTrue(request.getPatientId()).orElseThrow(
                                () -> new ResourceNotFoundException("Patient not found."));

                if (!request.getItems().isEmpty()) {

                        for (CreatePharmacyOrderItemDto item : request.getItems()) {
                                Pharmacy pharmacy = pharmacyRepository.findById(item.getPharmacyId())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "No such pharmacy exists."));

                                PharmacyOrder order = pharmacyOrderRepository
                                                .findByPrescriptionAndPharmacyAndPatientAndOrderStatus(prescription,
                                                                pharmacy,
                                                                patient, OrderStatusEnum.DRAFT)
                                                .orElse(null);

                                if (order == null) {
                                        order = new PharmacyOrder();
                                        order.setPharmacy(pharmacy);
                                        order.setOrderStatus(OrderStatusEnum.DRAFT);
                                        order.setPrescription(prescription);
                                        order.setPatient(
                                                        prescription.getAppointment().getPatient().getUser());
                                        order.setCreatedBy(userService.fetchCurrentUser());
                                        order.setItems(new ArrayList<>());
                                }

                                PharmacyOrderItem newItem = new PharmacyOrderItem();

                                PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                                                .findById(item.getDispensedMedicineId())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "No item exists in pharmacy inventory."));

                                Hospital hospital = hospitalRepository
                                                .findByIdAndStatus(pharmacy.getHospital().getId(),
                                                                HospitalStatus.ACTIVE)
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "No such active hospital exists."));

                                newItem.setPharmacy(pharmacy);

                                PrescriptionItem prescriptionItem = prescriptionItemRepository
                                                .findById(item.getPrescriptionItemId())
                                                .orElseThrow(() -> new ResourceNotFoundException(
                                                                "No such prescription exists."));

                                newItem.setHasPrescription(true);
                                newItem.setPrescriptionItem(prescriptionItem);

                                newItem.setDispensedMedicine(inventoryItem);

                                if (inventoryItem.getStockQuantity() >= item.getRequestedQuantity()) {
                                        newItem.setRequestedQuantity(item.getRequestedQuantity());
                                } else {
                                        throw new InsufficientStockException(
                                                        "Enough medicine stock not available in pharmacy inventory.");
                                }
                                newItem.setPharmacyOrder(order);
                                newItem.setUnitPrice(item.getUnitPrice());

                                order.getItems().add(newItem);

                                Long quantityLeft = inventoryItem.getStockQuantity()
                                                - newItem.getRequestedQuantity();
                                inventoryItem.setStockQuantity(quantityLeft);

                                // if inventory item restock needed
                                if (quantityLeft <= inventoryItem.getRestockIndicatorLevel()) {

                                        Role role = roleRepository
                                                        .findByNameAndHospitalAndActiveTrue(
                                                                        "ROLE_PHARMACY_MANAGER",
                                                                        hospital)
                                                        .orElse(null);

                                        List<HospitalUsersIdentity> users = hospitalJoinRepository
                                                        .findByRoleAndPharmaciesContaining(role,
                                                                        pharmacy);

                                        for (HospitalUsersIdentity user : users) {
                                                CreateNotificationDto notifcation = new CreateNotificationDto(
                                                                user.getUser().getId(),
                                                                "INVENTORY_ITEM_NEEDS_TO_BE_RESTOCKED",
                                                                "Pharmacy: " + pharmacy.getName()
                                                                                + " needs inventory item: "
                                                                                + inventoryItem.getMedicine()
                                                                                                .getGenericName()
                                                                                + "to be restocked.");
                                                notificationService.createNotification(notifcation);
                                        }
                                }
                                pharmacyInventoryItemRepository.save(inventoryItem);

                                PharmacyOrder saved = pharmacyOrderRepository.save(order);

                                if (saved.getPatient() != null) {
                                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                                        saved.getPatient().getId(),
                                                        "PHARMACY_ORDER_CREATED",
                                                        "A pharmacy order has been created for you.");

                                        notificationService.createNotification(notifcation);
                                }
                        }
                }

        }

        @Auditable(action = "PHARMACY_ORDER_PLACED", entityType = "PHARMACY_ORDER", entityId = "#orderId")
        public String placeOrder(UUID orderId) {
                PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order exists"));

                order.setOrderStatus(OrderStatusEnum.PENDING);

                if (order.getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        order.getPatient().getId(),
                                        "PHARMACY_ORDER_PLACED",
                                        "Your pharmacy order is placed.");

                        notificationService.createNotification(notifcation);
                }

                return "Pharmacy Order placed successfully.";

        }

        public List<PharmacyOrderResponseDto> viewDraftOrder(UUID prescriptionId) {

                Prescription prescription = prescriptionRepository.findById(prescriptionId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription exists"));

                List<PharmacyOrder> orders = pharmacyOrderRepository
                                .findByPrescriptionAndOrderStatus(prescription, OrderStatusEnum.DRAFT);

                return orders.isEmpty() ? null
                                : orders.stream().map(order -> new PharmacyOrderResponseDto(
                                                order.getId(),
                                                order.getPharmacy().getHospital().getName(),
                                                order.getPharmacy().getName(),
                                                (order.getPatient() != null ? order.getPatient().getEmail() : null),
                                                (order.getPrescription() != null ? order.getPrescription().getId()
                                                                : null),
                                                order.getCreatedBy().getId(),
                                                order.getItems().stream().map(item -> new PharmacyOrderItemResponseDto(
                                                                item.getId(),
                                                                (item.getPrescriptionItem() != null
                                                                                ? item.getPrescriptionItem().getId()
                                                                                : null),
                                                                item.getPharmacy().getId(),
                                                                item.getPharmacy().getName(),
                                                                item.getPharmacy().getPhoneNumber(),
                                                                item.getPharmacy().getEmail(),
                                                                item.getDispensedMedicine().getMedicine()
                                                                                .getGenericName(),
                                                                item.getDispensedMedicine().getUnitPrice(),
                                                                item.getDispensedQuantity(),
                                                                item.getDispensedQuantity(),
                                                                item.isHasPrescription())).toList(),
                                                order.getAdditionalWalkInDetails(),
                                                order.getCreatedAt())).toList();
        }

        public void editRequestedQuantity(UUID itemId, Long quantity) {
                PharmacyOrderItem item = pharmacyOrderItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such order item exists"));
                item.setRequestedQuantity(quantity);

                pharmacyOrderItemRepository.save(item);
        }
}
