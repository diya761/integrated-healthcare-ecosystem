package com.healthcare.backend.pharmacyorder.service;

import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.invoice.dto.CreateInvoiceDto;
import com.healthcare.backend.invoice.dto.CreateInvoiceItemDto;
import com.healthcare.backend.invoice.enums.InvoiceType;
import com.healthcare.backend.invoice.service.InvoiceService;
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

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;
import com.healthcare.backend.pharmacyorder.dto.CreatePharmacyOrderDto;
import com.healthcare.backend.pharmacyorder.dto.CreatePharmacyOrderItemDto;
import com.healthcare.backend.pharmacyorder.dto.PharmacyOrderItemResponseDto;
import com.healthcare.backend.pharmacyorder.dto.PharmacyOrderResponseDto;
import com.healthcare.backend.pharmacyorder.entity.PharmacyOrder;
import com.healthcare.backend.pharmacyorder.entity.PharmacyOrderItem;
import com.healthcare.backend.pharmacyorder.enums.OrderStatusEnum;
import com.healthcare.backend.pharmacyorder.repository.PharmacyOrderItemRepository;
import com.healthcare.backend.pharmacyorder.repository.PharmacyOrderRepository;

@Service
public class PharmacyOrderService {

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
    private ObjectMapper objectMapper;

    public PharmacyOrderService(
            PharmacyOrderRepository pharmacyOrderRepository,
            PharmacyOrderItemRepository pharmacyOrderItemRepository, PrescriptionRepository prescriptionRepository,
            PharmacyRepository pharmacyRepository, HospitalJoinRepository hospitalJoinRepository,
            RoleRepository roleRepository, UserRepository userRepository, HospitalRepository hospitalRepository,
            PrescriptionItemRepository prescriptionItemRepository, ObjectMapper objectMapper,
            PharmacyInventoryItemRepository pharmacyInventoryItemRepository, InvoiceService invoiceService) {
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
        this.objectMapper = objectMapper;
    }

    public PharmacyOrderResponseDto createOrder(CreatePharmacyOrderDto request) {

        Pharmacy pharmacy = pharmacyRepository.findById(request.getPharmacyId())
                .orElseThrow(() -> new RuntimeException("No such pharmacy exists."));

        Hospital hospital = hospitalRepository.findByIdAndStatus(pharmacy.getHospital().getId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No such active hospital exists."));

        PharmacyOrder order = new PharmacyOrder();
        order.setPharmacy(pharmacy);
        order.setOrderStatus(OrderStatusEnum.PENDING);

        // case 1: patient has appointment and prescription
        if (request.getPrescriptionId() != null) {

            Prescription prescription = prescriptionRepository.findById(request.getPrescriptionId())
                    .orElseThrow(() -> new RuntimeException("No such prescription exists."));

            order.setPrescription(prescription);

            order.setPatient(prescription.getAppointment().getPatient());

            List<PharmacyOrderItem> items = new ArrayList<>();

            if (!request.getItems().isEmpty()) {

                for (CreatePharmacyOrderItemDto item : request.getItems()) {

                    PharmacyOrderItem newItem = new PharmacyOrderItem();

                    PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                            .findById(item.getDispensedMedicineId())
                            .orElseThrow(() -> new RuntimeException("No item exists in pharmacy inventory."));

                    if (item.isHasPrescription()) {

                        PrescriptionItem prescriptionItem = prescriptionItemRepository
                                .findById(item.getPrescriptionItemId())
                                .orElseThrow(() -> new RuntimeException("No such prescription exists."));

                        newItem.setHasPrescription(true);
                        newItem.setPrescriptionItem(prescriptionItem);
                    } else {
                        item.setHasPrescription(false);
                    }
                    newItem.setDispensedMedicine(inventoryItem);
                    newItem.setDispensedQuantity(item.getDispensedQuantity());
                    newItem.setPharmacyOrder(order);

                    items.add(pharmacyOrderItemRepository.save(newItem));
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
            }

            List<PharmacyOrderItem> items = new ArrayList<>();

            if (!request.getItems().isEmpty()) {

                for (CreatePharmacyOrderItemDto item : request.getItems()) {

                    PharmacyOrderItem newItem = new PharmacyOrderItem();

                    PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                            .findById(item.getDispensedMedicineId())
                            .orElseThrow(() -> new RuntimeException("No item exists in pharmacy inventory."));

                    item.setHasPrescription(false);
                    newItem.setDispensedMedicine(inventoryItem);
                    newItem.setDispensedQuantity(item.getDispensedQuantity());
                    newItem.setPharmacyOrder(order);

                    items.add(pharmacyOrderItemRepository.save(newItem));
                }
            }
            order.setItems(items);

            // case 3: patient is not registered on platform
            if (request.getAdditionalWalkInDetails() != null) {
                order.setAdditionalWalkInDetails(request.getAdditionalWalkInDetails());
            }
        }

        PharmacyOrder saved = pharmacyOrderRepository.save(order);

        return new PharmacyOrderResponseDto(
                saved.getId(),
                saved.getPharmacy().getHospital().getName(),
                saved.getPharmacy().getName(),
                (saved.getPatient() != null ? saved.getPatient().getUser().getEmail() : null),
                (saved.getPrescription() != null ? saved.getPrescription().getId() : null),
                saved.getItems().stream().map(item -> new PharmacyOrderItemResponseDto(
                        item.getId(),
                        (item.getPrescriptionItem() != null ? item.getPrescriptionItem().getId() : null),
                        item.getDispensedMedicine().getMedicine().getGenericName(),
                        item.getDispensedMedicine().getUnitPrice(),
                        item.getDispensedQuantity(),
                        item.isHasPrescription())).toList(),
                saved.getAdditionalWalkInDetails(),
                saved.getCreatedAt());
    }

    public PharmacyOrderResponseDto viewOrder(UUID orderId) {

        PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("No such order exists"));

        return new PharmacyOrderResponseDto(
                order.getId(),
                order.getPharmacy().getHospital().getName(),
                order.getPharmacy().getName(),
                (order.getPatient() != null ? order.getPatient().getUser().getEmail() : null),
                (order.getPrescription() != null ? order.getPrescription().getId() : null),
                order.getItems().stream().map(item -> new PharmacyOrderItemResponseDto(
                        item.getId(),
                        (item.getPrescriptionItem() != null ? item.getPrescriptionItem().getId() : null),
                        item.getDispensedMedicine().getMedicine().getGenericName(),
                        item.getDispensedMedicine().getUnitPrice(),
                        item.getDispensedQuantity(),
                        item.isHasPrescription())).toList(),
                order.getAdditionalWalkInDetails(),
                order.getCreatedAt());
    }

    public List<PharmacyOrderResponseDto> viewAllOrders(UUID pharmacyId) {

        Pharmacy pharmacy = pharmacyRepository.findById(pharmacyId)
                .orElseThrow(() -> new RuntimeException("No such pharmacy exists."));

        List<PharmacyOrder> orders = pharmacyOrderRepository.findByPharmacy(pharmacy);

        return orders.stream().map(order -> new PharmacyOrderResponseDto(
                order.getId(),
                order.getPharmacy().getHospital().getName(),
                order.getPharmacy().getName(),
                (order.getPatient() != null ? order.getPatient().getUser().getEmail() : null),
                (order.getPrescription() != null ? order.getPrescription().getId() : null),
                order.getItems().stream().map(item -> new PharmacyOrderItemResponseDto(
                        item.getId(),
                        (item.getPrescriptionItem() != null ? item.getPrescriptionItem().getId() : null),
                        item.getDispensedMedicine().getMedicine().getGenericName(),
                        item.getDispensedMedicine().getUnitPrice(),
                        item.getDispensedQuantity(),
                        item.isHasPrescription())).toList(),
                order.getAdditionalWalkInDetails(),
                order.getCreatedAt())).toList();
    }

    public PharmacyOrderItemResponseDto addItem(UUID orderId, CreatePharmacyOrderItemDto request) {

        PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("No such order exists"));

        PharmacyOrderItem item = new PharmacyOrderItem();
        item.setPharmacyOrder(order);
        if (request.getPrescriptionItemId() != null) {
            PrescriptionItem prescriptionItem = prescriptionItemRepository
                    .findById(request.getPrescriptionItemId())
                    .orElseThrow(() -> new RuntimeException("No such prescription exists."));

            item.setPrescriptionItem(prescriptionItem);
        }
        ;
        PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                .findById(request.getDispensedMedicineId())
                .orElseThrow(() -> new RuntimeException("No item exists in pharmacy inventory."));

        item.setDispensedMedicine(inventoryItem);
        item.setDispensedQuantity(request.getDispensedQuantity());
        item.setHasPrescription(request.isHasPrescription());

        PharmacyOrderItem saved = pharmacyOrderItemRepository.save(item);
        order.getItems().add(saved);
        pharmacyOrderRepository.save(order);

        return new PharmacyOrderItemResponseDto(
                saved.getId(),
                (saved.getPrescriptionItem() != null ? saved.getPrescriptionItem().getId() : null),
                saved.getDispensedMedicine().getMedicine().getGenericName(),
                saved.getDispensedMedicine().getUnitPrice(),
                saved.getDispensedQuantity(),
                saved.isHasPrescription());

    }

    public PharmacyOrderItemResponseDto editItem(UUID itemId, CreatePharmacyOrderItemDto request) {

        PharmacyOrderItem item = pharmacyOrderItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("No such order item exists"));

        if (request.getPrescriptionItemId() != null) {
            PrescriptionItem prescriptionItem = prescriptionItemRepository
                    .findById(request.getPrescriptionItemId())
                    .orElseThrow(() -> new RuntimeException("No such prescription exists."));

            item.setPrescriptionItem(prescriptionItem);
        }

        PharmacyInventoryItem inventoryItem = pharmacyInventoryItemRepository
                .findById(request.getDispensedMedicineId())
                .orElseThrow(() -> new RuntimeException("No item exists in pharmacy inventory."));

        item.setDispensedMedicine(inventoryItem);
        item.setDispensedQuantity(request.getDispensedQuantity());
        item.setHasPrescription(request.isHasPrescription());

        PharmacyOrderItem saved = pharmacyOrderItemRepository.save(item);

        return new PharmacyOrderItemResponseDto(
                saved.getId(),
                (saved.getPrescriptionItem() != null ? saved.getPrescriptionItem().getId() : null),
                saved.getDispensedMedicine().getMedicine().getGenericName(),
                saved.getDispensedMedicine().getUnitPrice(),
                saved.getDispensedQuantity(),
                saved.isHasPrescription());
    }

    public String removeItem(UUID itemId) {
        PharmacyOrderItem item = pharmacyOrderItemRepository.findById(itemId)
                .orElseThrow(() -> new RuntimeException("No such order item exists"));

        PharmacyOrder order = item.getPharmacyOrder();

        order.getItems().remove(item);
        pharmacyOrderRepository.save(order);

        pharmacyOrderItemRepository.delete(item);

        return "Pharmacy Order Item deleted Successfully";
    }

    public String cancelOrder(UUID orderId) {
        PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("No such order exists"));

        order.setOrderStatus(OrderStatusEnum.CANCELLED);

        return "Pharmacy Order cancelled successfully.";
    }

    public String completeOrder(UUID orderId) {
        PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("No such order exists"));

        order.setOrderStatus(OrderStatusEnum.COMPLETED);

        return "Pharmacy Order completed successfully.";
    }

    public String generateInvoice(UUID orderId) {
        PharmacyOrder order = pharmacyOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("No such order exists"));

        BigDecimal total = BigDecimal.valueOf(0);
        for (PharmacyOrderItem item : order.getItems()) {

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
        invoiceItem.setInvoiceDetails(objectMapper.convertValue(orderId,
                new TypeReference<Map<String, Object>>() {
                }));

        invoice.getItems().add(invoiceItem);

        invoiceService.createInvoice(invoice);

        return "Order Invoice generated and send to patient successfully.";
    }

}
