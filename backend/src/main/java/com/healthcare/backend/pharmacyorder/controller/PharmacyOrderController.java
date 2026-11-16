package com.healthcare.backend.pharmacyorder.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.pharmacyorder.dto.CreatePharmacyOrderDto;
import com.healthcare.backend.pharmacyorder.dto.CreatePharmacyOrderItemDto;
import com.healthcare.backend.pharmacyorder.dto.CreatePrescriptionOrderDto;
import com.healthcare.backend.pharmacyorder.dto.EditPharmacyOrderDto;
import com.healthcare.backend.pharmacyorder.dto.PharmacyOrderItemResponseDto;
import com.healthcare.backend.pharmacyorder.dto.PharmacyOrderResponseDto;
import com.healthcare.backend.pharmacyorder.service.PharmacyOrderService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/pharmacy-order")
public class PharmacyOrderController {

    private PharmacyOrderService pharmacyOrderService;

    public PharmacyOrderController(PharmacyOrderService pharmacyOrderService) {
        this.pharmacyOrderService = pharmacyOrderService;
    }

    @PostMapping("/create")
    // Pharmacy Manager and Pharmacy staff can create a pharmacy order
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#request.pharmacyId, 'CREATE_PHARMACY_ORDER')")
    public ResponseEntity<PharmacyOrderResponseDto> createOrder(@RequestBody CreatePharmacyOrderDto request) {

        PharmacyOrderResponseDto response = pharmacyOrderService.createOrder(request);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view")
    // Pharmacy Manager, Pharmacy staff, patient can view its own pharmacy order
    @PreAuthorize("@hospitalSecurity.handleOwnPharmacyOrders(#orderId, 'VIEW_PATIENT_PHARMACY_ORDER')")
    public ResponseEntity<PharmacyOrderResponseDto> viewOrder(@RequestBody UUID orderId) {

        PharmacyOrderResponseDto response = pharmacyOrderService.viewOrder(orderId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-all")
    // Pharmacy Manager and Pharmacy staff can view all pharmacy orders
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#pharmacyId, 'VIEW_ALL_PHARMACY_ORDER')")
    public ResponseEntity<List<PharmacyOrderResponseDto>> viewAllOrders(@RequestParam UUID pharmacyId) {

        List<PharmacyOrderResponseDto> response = pharmacyOrderService.viewAllOrders(pharmacyId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/patient/view-all")
    // Pharmacy Manager and Pharmacy staff can view all pharmacy orders
    // @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#pharmacyId,
    // 'VIEW_ALL_PHARMACY_ORDER')")
    public ResponseEntity<List<PharmacyOrderResponseDto>> viewPatientOrders(@RequestParam UUID userId) {

        List<PharmacyOrderResponseDto> response = pharmacyOrderService.viewPatientOrders(userId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/add-item")
    // Pharmacy Manager and Pharmacy staff can add a pharmacy order item for their
    // pharmacy orders
    // @PreAuthorize("@hospitalSecurity.handleOwnPharmacyOrders(#orderId, 'ADD_PHARMACY_ORDER_ITEM')")
    public ResponseEntity<PharmacyOrderItemResponseDto> addOrderItem(
            @RequestParam UUID orderId,
            @RequestBody CreatePharmacyOrderItemDto request) {

        PharmacyOrderItemResponseDto response = pharmacyOrderService.addItem(orderId, request);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/edit-item")
    // Pharmacy Manager and Pharmacy staff can edit a pharmacy order item for their
    // pharmacy orders
    @PreAuthorize("@hospitalSecurity.handleOwnPharmacyOrders(#itemId, 'EDIT_PHARMACY_ORDER_ITEM')")
    public ResponseEntity<PharmacyOrderItemResponseDto> editOrderItem(
            @RequestParam UUID itemId,
            @RequestBody CreatePharmacyOrderItemDto request) {

        PharmacyOrderItemResponseDto response = pharmacyOrderService.editItem(itemId, request);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/remove-item")
    // user can remove item from their created pharmacy order
    // @PreAuthorize("@hospitalSecurity.viewMyPharmacyOrder(#itemId, 'REMOVE_PHARMACY_ORDER_ITEM')")
    public ResponseEntity<Map<String, String>> removeOrderItem(
            @RequestParam UUID itemId) {

        String response = pharmacyOrderService.removeItem(itemId);

        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/cancel-order")
    // Pharmacy Manager, Patient and Pharmacy staff can cancel a pharmacy order
    @PreAuthorize("@hospitalSecurity.handleOwnPharmacyOrders(#orderId, 'CANCEL_PHARMACY_ORDER')")
    public ResponseEntity<Map<String, String>> cancelOrder(
            @RequestParam UUID orderId) {

        String response = pharmacyOrderService.cancelOrder(orderId);

        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/edit-order")
    // Pharmacy Manager and Pharmacy staff can edit a pharmacy order
    @PreAuthorize("@hospitalSecurity.handleOwnPharmacyOrders(#request.orderId, 'COMPLETE_PHARMACY_ORDER')")
    public ResponseEntity<Map<String, String>> editOrder(
            @RequestBody EditPharmacyOrderDto request) {

        pharmacyOrderService.editOrder(request);

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/complete-order")
    // Pharmacy Manager and Pharmacy staff can complete a pharmacy order
    @PreAuthorize("@hospitalSecurity.handleOwnPharmacyOrders(#request.orderId, 'COMPLETE_PHARMACY_ORDER')")
    public ResponseEntity<Map<String, String>> completeOrder(
            @RequestBody EditPharmacyOrderDto request) {

        String response = pharmacyOrderService.completeOrder(request);

        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    // create invoice
    @PutMapping("/generate-invoice")
    // Pharmacy Manager and Pharmacy staff can generate an invoice
    @PreAuthorize("@hospitalSecurity.handleOwnPharmacyOrders(#orderId, 'GENERATE_PHARMACY_INVOICE')")
    public ResponseEntity<Map<String, String>> generateInvoice(
            @RequestParam UUID orderId) {

        String response = pharmacyOrderService.generateInvoice(orderId);

        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PostMapping("/prescription/create")
    // Anyone can create a pharmacy order
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> createPrescriptionOrder(@RequestBody CreatePrescriptionOrderDto request) {

        pharmacyOrderService.createPrescriptionOrder(request);

        return ResponseEntity.ok().build();
    }

    @PostMapping("/patient/create")
    // Anyone can create a pharmacy order
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> createPatientPharmacyOrder(@RequestBody CreatePrescriptionOrderDto request) {

        pharmacyOrderService.createPatientPharmacyOrder(request);

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/place")
    // user can place their created pharmacy order
    @PreAuthorize("@hospitalSecurity.viewMyPharmacyOrders(#orderIds, 'PLACE_ORDER')")
    public ResponseEntity<String> placeAllOrders(@RequestBody List<UUID> orderIds) {

        pharmacyOrderService.placeAllOrders(orderIds);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/get-draft")
    // user can view draft of their created pharmacy order
    @PreAuthorize("@hospitalSecurity.viewMyPharmacyOrder(#prescriptionId, 'VIEW_DRAFT_ORDER')")
    public ResponseEntity<List<PharmacyOrderResponseDto>> viewDraftOrder(@RequestParam UUID prescriptionId) {

        List<PharmacyOrderResponseDto> response = pharmacyOrderService.viewDraftOrder(prescriptionId);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/patient/edit-quantity")
    // user can edit item of their created pharmacy order
    @PreAuthorize("@hospitalSecurity.viewMyPharmacyOrder(#orderItemId, 'EDIT_PHARMACY_ORDER_QUANTITY_ITEM')")
    public ResponseEntity<String> editRequestedQuantity(@RequestParam UUID orderItemId, @RequestParam Long quantity) {

        pharmacyOrderService.editRequestedQuantity(orderItemId, quantity);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/view-my-drafts")
    // Pharmacy Manager and Pharmacy staff can view all pharmacy orders
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#pharmacyId, 'VIEW_ALL_PHARMACY_ORDER')")
    public ResponseEntity<List<PharmacyOrderResponseDto>> viewMyDraftOrders(@RequestParam UUID pharmacyId) {

        List<PharmacyOrderResponseDto> response = pharmacyOrderService.viewMyDraftOrders(pharmacyId);

        return ResponseEntity.ok(response);
    }

}
