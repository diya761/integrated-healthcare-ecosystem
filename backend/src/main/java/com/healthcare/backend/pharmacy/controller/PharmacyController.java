package com.healthcare.backend.pharmacy.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.pharmacy.dto.CreatePharmacyDto;
import com.healthcare.backend.pharmacy.dto.PharmacyResponseDto;
import com.healthcare.backend.pharmacy.dto.PharmacyStaffDto;
import com.healthcare.backend.pharmacy.dto.UpdatePharmacyDto;
import com.healthcare.backend.pharmacy.service.PharmacyService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/pharmacy")
public class PharmacyController {

    private PharmacyService pharmacyService;

    public PharmacyController(
            PharmacyService pharmacyService) {
        this.pharmacyService = pharmacyService;
    }

    @PostMapping("/add")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'ADD_PHARMACY')")
    public ResponseEntity<PharmacyResponseDto> addPharmacy(@RequestBody CreatePharmacyDto request) {

        PharmacyResponseDto response = pharmacyService.createPharmacy(request);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view")
    // VIEW_PHARMACY
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PharmacyResponseDto> viewPharmacy(
            @RequestParam UUID pharmacyId) {

        PharmacyResponseDto response = pharmacyService.viewPharmacy(pharmacyId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/hospital")
    // VIEW_ALL_HOSPITAL_PHARAMCY
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<PharmacyResponseDto>> viewAllHospitalsPharmacy(
            @RequestParam UUID hospitalId) {

        List<PharmacyResponseDto> response = pharmacyService.viewAllHospitalPharmacy(hospitalId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-all")
    // VIEW_ALL_PHARAMCY
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<PharmacyResponseDto>> viewAllPharmacy() {

        List<PharmacyResponseDto> response = pharmacyService.viewAllPharmacy();

        return ResponseEntity.ok(response);
    }

    @PutMapping("/update-details")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'UPDATE_PHARMACY')")
    public ResponseEntity<PharmacyResponseDto> updatePharmacyDetails(
            @RequestParam UUID id,
            @RequestBody UpdatePharmacyDto request) {
        PharmacyResponseDto response = pharmacyService.updatePharmacy(id, request);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/deactivate")
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#id, 'DEACTIVATE_PHARMACY')")
    public ResponseEntity<Map<String, String>> deactivatePharmacy(@RequestParam UUID id) {
        String result = pharmacyService.deactivatePharmacy(id);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/activate")
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#id, 'ACTIVATE_PHARMACY')")
    public ResponseEntity<Map<String, String>> activatePharmacy(@RequestParam UUID id) {
        String result = pharmacyService.activatePharmacy(id);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/staff")
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#pharmacyId, 'VIEW_ALL_PHARMACY_USERS')")
    public ResponseEntity<List<PharmacyStaffDto>> getPharmacyStaffDetails(@RequestParam UUID pharmacyId) {

        List<PharmacyStaffDto> response = pharmacyService.getPharmacyStaffDetails(pharmacyId);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    // VIEW_MY_PHARMACIES
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<PharmacyResponseDto>> getMyPharmacies(@RequestParam UUID userId) {

        List<PharmacyResponseDto> response = pharmacyService.getMyPharmacies(userId);
        
        return ResponseEntity.ok(response);
    }
}
