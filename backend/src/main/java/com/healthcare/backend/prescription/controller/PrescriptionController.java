package com.healthcare.backend.prescription.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.prescription.dto.CreatePrescriptionItemDto;
import com.healthcare.backend.prescription.dto.EditPrescriptionItemDto;
import com.healthcare.backend.prescription.dto.PharmacyMedicineDetails;
import com.healthcare.backend.prescription.dto.PrescriptionItemResponseDto;
import com.healthcare.backend.prescription.dto.PrescriptionResponseDto;
import com.healthcare.backend.prescription.service.PrescriptionService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/prescription")
public class PrescriptionController {

    private PrescriptionService prescriptionService;

    public PrescriptionController(PrescriptionService prescriptionService) {
        this.prescriptionService = prescriptionService;
    }

    @PostMapping("/add")
    // only a doctor can add a prescription for his own appointment
    @PreAuthorize("@hospitalSecurity.canAddPrescription(#appointmentId, 'ADD_PRESCRIPTION')")
    public ResponseEntity<PrescriptionResponseDto> addPrescription(@RequestParam UUID appointmentId) {

        PrescriptionResponseDto response = prescriptionService.addPrescription(appointmentId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/add-item")
    // only a doctor can add a prescription item to a prescription he created
    @PreAuthorize("@hospitalSecurity.hasPrescriptionPermission(#request.prescriptionId, 'ADD_PRESCRIPTION_ITEM')")
    public ResponseEntity<PrescriptionItemResponseDto> addPrescriptionItem(
            @RequestBody CreatePrescriptionItemDto request) {

        PrescriptionItemResponseDto response = prescriptionService
                .addPrescriptionItem(request);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/edit-item")
    // only a doctor can edit a prescription item to a prescription he created
    @PreAuthorize("@hospitalSecurity.hasPrescriptionPermission(#itemId, 'EDIT_PRESCRIPTION_ITEM')")
    public ResponseEntity<PrescriptionItemResponseDto> editPrescriptionItem(
            @RequestParam UUID itemId,
            @RequestBody EditPrescriptionItemDto request) {

        PrescriptionItemResponseDto response = prescriptionService
                .editPrescriptionItem(itemId, request);

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/remove-item")
    // only a doctor can remove a prescription item to a prescription he created
    @PreAuthorize("@hospitalSecurity.hasPrescriptionPermission(#itemId, 'REMOVE_PRESRIPTION_ITEM')")
    public ResponseEntity<Map<String, String>> removePrescriptionItem(
            @RequestParam UUID itemId) {

        String response = prescriptionService
                .removePrescriptionItem(itemId);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/view")
    // either a doctor, patient to which prescription appointment belongs can view
    // it or
    // pharmacy staff or pharmacy manager could view it
    @PreAuthorize("@hospitalSecurity.viewPrescription(#prescriptionId, 'VIEW_PRESCRIPTION')")
    public ResponseEntity<PrescriptionResponseDto> viewPrescription(
            @RequestParam UUID prescriptionId) {
        PrescriptionResponseDto response = prescriptionService.viewPrescription(prescriptionId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-item")
    // either a doctor, patient to which prescription apointment belongs can view it
    // or
    // pharmacy staff or pharmacy manager could view it
    @PreAuthorize("@hospitalSecurity.viewPrescription(#itemId, 'VIEW_PRESCRIPTION_ITEM')")
    public ResponseEntity<PrescriptionItemResponseDto> viewPrescriptionItem(
            @RequestParam UUID itemId) {
        PrescriptionItemResponseDto response = prescriptionService.viewPrescriptionItem(itemId);

        return ResponseEntity.ok(response);
    }


    @GetMapping("/get-medicine-options")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<PharmacyMedicineDetails>> getComparisonOptions(@RequestParam(required = false) UUID prescriptionItemId, @RequestParam UUID medicineId) {
        
        List<PharmacyMedicineDetails> response = prescriptionService.getComparisonOptions(prescriptionItemId, medicineId);

        return ResponseEntity.ok(response);
    }
    
}
