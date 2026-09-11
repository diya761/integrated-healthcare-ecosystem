package com.healthcare.backend.pharmacy.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.pharmacy.dto.CreatePharmacyDto;
import com.healthcare.backend.pharmacy.dto.PharmacyResponseDto;
import com.healthcare.backend.pharmacy.dto.UpdatePharmacyDto;
import com.healthcare.backend.pharmacy.service.PharmacyService;

import java.util.List;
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
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PharmacyResponseDto> viewPharmacy(
            @RequestParam UUID pharmacyId) {

        PharmacyResponseDto response = pharmacyService.viewPharmacy(pharmacyId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/hospital/view-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<PharmacyResponseDto>> viewAllHospitalsPharmacy(
            @RequestParam UUID hospitalId) {

        List<PharmacyResponseDto> response = pharmacyService.viewAllHospitalPharmacy(hospitalId);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<PharmacyResponseDto>> viewAllPharmacy() {

        List<PharmacyResponseDto> response = pharmacyService.viewAllPharmacy();
        
        return ResponseEntity.ok(response);
    }

    @PutMapping("/update-details")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'UPDATE_PHARMACY')")
    public ResponseEntity<PharmacyResponseDto> updatePharmacyDetails(
        @RequestParam UUID id, 
        @RequestBody UpdatePharmacyDto request) 
    {
        PharmacyResponseDto response = pharmacyService.updatePharmacy(id, request);
        
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/deactivate")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'DEACTIVATE_PHARMACY')")
    public ResponseEntity<String> updatePharmacy(@RequestParam UUID id) 
    {
        String response = pharmacyService.deactivatePharmacy(id);
        
        return ResponseEntity.ok(response);
    }
}
