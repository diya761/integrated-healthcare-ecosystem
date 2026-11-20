package com.healthcare.backend.laborder.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.healthcare.backend.laborder.dto.CreateLabOrderDto;
import com.healthcare.backend.laborder.dto.CreateLabOrderItemDto;
import com.healthcare.backend.laborder.dto.LabOrderItemResponseDto;
import com.healthcare.backend.laborder.dto.LabOrderResponseDto;
import com.healthcare.backend.laborder.dto.LabTestRequestDetailsDto;
import com.healthcare.backend.laborder.dto.ScheduleLabTestDto;
import com.healthcare.backend.laborder.service.LabOrderService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/lab-order")
public class LabOrderController {

    private LabOrderService labOrderService;

    public LabOrderController(LabOrderService labOrderService) {
        this.labOrderService = labOrderService;
    }

    @PostMapping("/create")
    // Patient, doctor and lab staff can create a lab order
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<LabOrderResponseDto> createLabOrder(@RequestBody CreateLabOrderDto request) {

        LabOrderResponseDto response = labOrderService.createLabOrder(request);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view")
    // patient can view its lab-order, lab staff can view lab-order of their
    // hospital
    // doctor can view their appointment's lab order
    @PreAuthorize("@hospitalSecurity.canViewLabOrder(#labOrderId, 'VIEW_LAB_ORDER')")
    public ResponseEntity<LabOrderResponseDto> viewLabOrder(@RequestParam UUID labOrderId) {

        LabOrderResponseDto response = labOrderService.viewLabOrder(labOrderId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-pending")
    @PreAuthorize("@hospitalSecurity.canViewLabOrder(#createdById, 'VIEW_MY_DRAFT_ORDER')")
    public ResponseEntity<LabOrderResponseDto> viewPendingLabOrder(@RequestParam UUID createdById) {

        LabOrderResponseDto response = labOrderService.viewDraftLabOrder(createdById);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/staff/view-pending")
    @PreAuthorize("@hospitalSecurity.canViewLabOrder(#createdById, 'VIEW_LAB_DRAFT_ORDERS')")
    public ResponseEntity<List<LabOrderResponseDto>> viewPendingLabOrdersByStaff(@RequestParam UUID createdById) {

        List<LabOrderResponseDto> response = labOrderService.viewPendingLabOrdersByStaff(createdById);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/hospital/view-all")
    // Only lab staff can view all lab orders of their hospital
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#hospitalId, 'VIEW_HOSPITAL_ALL_LAB_ORDERS')")
    public ResponseEntity<List<LabOrderResponseDto>> viewAllHospitalLabOrder(@RequestParam UUID hospitalId) {

        List<LabOrderResponseDto> response = labOrderService.viewAllHospitalLabOrder(hospitalId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/patient/view-all")
    // Only lab staff can view all lab orders of their hospital
    @PreAuthorize("@hospitalSecurity.canViewLabOrder(#patientId, 'VIEW_PATIENT_LAB_ORDERS')")
    public ResponseEntity<List<LabOrderResponseDto>> viewPatientAllLabOrder(@RequestParam UUID patientId) {

        List<LabOrderResponseDto> response = labOrderService.viewPatientAllLabOrder(patientId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-item")
    // patient can view its lab-order-item, lab staff can view lab-order-items of
    // their hospital
    // doctor can view their appointment's lab order items
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#itemId, 'VIEW_LAB_ORDER_ITEM')")
    public ResponseEntity<LabOrderItemResponseDto> viewLabOrderItem(
            @RequestParam UUID itemId) {

        LabOrderItemResponseDto response = labOrderService.viewLabOrderItem(itemId);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/item/mark-in-progress")
    // Only Lab-staff can mark an lab-order-item in progress
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#itemId, 'MARK_IN_PROGRESS_LAB_ORDER')")
    public ResponseEntity<Map<String, String>> markInProgressOrderItem(@RequestParam UUID itemId) {

        String response = labOrderService.markInProgressOrderItem(itemId);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/item/mark-no-show")
    // Only Lab-staff can mark an lab-order-item in progress
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#itemId, 'MARK_NO_SHOW_LAB_ORDER')")
    public ResponseEntity<Map<String, String>> markNoShowOrderItem(@RequestParam UUID itemId) {

        String response = labOrderService.markNoShowOrderItem(itemId);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/cancel-item")
    // patient can cancel its lab-order-item, lab staff can cancel lab-order-items
    // of their hospital
    // doctor can cancel their appointment's lab order items
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#itemId, 'CANCEL_LAB_ORDER_ITEM')")
    public ResponseEntity<Map<String, String>> cancelOrderItem(@RequestParam UUID itemId) {

        String response = labOrderService.cancelOrderItem(itemId);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/remove-item")
    // doctor can remove their appointment's lab order items
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#itemId, 'REMOVE_LAB_ORDER_ITEM')")
    public ResponseEntity<Map<String, String>> removeOrderItem(@RequestParam UUID itemId) {

        String response = labOrderService.removeOrderItem(itemId);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/delete")
    // Only lab staff can delete their lab's labOrder
    @PreAuthorize("@hospitalSecurity.canViewLabOrder(#labOrderId, 'DELETE_LAB_ORDER')")
    public ResponseEntity<String> deleteLabOrder(@RequestParam UUID labOrderId) {

        labOrderService.deleteLabOrder(labOrderId);

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/item/add-results")
    // only lab-staff who handles order item can add add results to it
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#itemId, 'ADD_LAB_ITEM_RESULT')")
    public ResponseEntity<Map<String, String>> addResults(@RequestParam UUID itemId,
            @RequestParam("file") MultipartFile file) {

        String response = labOrderService.uploadLabResult(itemId, file);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/item/{itemId}/result")
    // only lab-staff who handles order item can add add results to it
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#itemId, 'VIEW_LAB_ITEM_RESULT')")
    public ResponseEntity<Map<String, String>> getLabResult(@PathVariable UUID itemId) {

        String signedUrl = labOrderService.getLabResultSignedUrl(itemId);
        Map<String, String> result = new HashMap<>();
        result.put("url", signedUrl);

        return ResponseEntity.ok(result);
    }

    @PutMapping("/add-item")
    // Only doctor and lab staff can add a lab order item to update a lab-order
    @PreAuthorize("@hospitalSecurity.canViewLabOrder(#labOrderId, 'ADD_LAB_ORDER_ITEM')")
    public ResponseEntity<Map<String, String>> addLabOrderItem(@RequestParam UUID labOrderId,
            @RequestBody CreateLabOrderItemDto request) {

        String response = labOrderService.addLabOrderItem(labOrderId, request);

        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PutMapping("/confirm")
    @PreAuthorize("@hospitalSecurity.canViewLabOrder(#labOrderId, 'CONFIRM_LAB_ORDER')")
    public ResponseEntity<String> confirmLabOrder(@RequestParam UUID labOrderId) {

        labOrderService.confirmLabOrder(labOrderId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/get-test-requests")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LabTestRequestDetailsDto>> getTestRequests(@RequestParam List<UUID> labIds) {

        List<LabTestRequestDetailsDto> response = labOrderService.getTestRequests(labIds);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/schedule-test")
    @PreAuthorize("@hospitalSecurity.canViewOrCancelLabOrderItem(#request.itemId, 'SCHEDULE_LAB_ORDER_ITEM')")
    public ResponseEntity<String> scheduleLabTest(@RequestBody ScheduleLabTestDto request) {

        labOrderService.scheduleLabTest(request);

        return ResponseEntity.ok().build();
    }

}
