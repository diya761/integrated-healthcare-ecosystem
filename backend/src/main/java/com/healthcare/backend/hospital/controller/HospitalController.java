package com.healthcare.backend.hospital.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.hospital.dto.UpdateHospitalDto;
import com.healthcare.backend.common.dto.DoctorDetailsDto;
import com.healthcare.backend.hospital.dto.CreateHospitalDto;
import com.healthcare.backend.hospital.dto.FetchStats;
import com.healthcare.backend.hospital.dto.HospitalResponseDto;
import com.healthcare.backend.hospital.dto.SuperAdminUpdateHospitalDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.NewHospitalRequest;
import com.healthcare.backend.hospital.service.HospitalService;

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
@RequestMapping("/hospital")
public class HospitalController {

    private HospitalService hospitalService;

    public HospitalController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @PostMapping("/add/request")
    // anyone can create new hospital request
    public ResponseEntity<Map<String, String>> createHospitalAddRequest(@RequestBody CreateHospitalDto hospital) {

        String result = hospitalService.createHospitalAddRequest(hospital);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/add")
    // APPROVE_HOSPITAL_REQUEST
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<Hospital> approveAndAddHospital(@RequestBody UUID requestId) {

        Hospital response = hospitalService.approveAndAddHospital(requestId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/request/reject")
    // REJECT_HOSPITAL_REQUEST
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<Map<String, String>> rejectHospitalRequest(@RequestBody UUID requestId) {

        String result = hospitalService.rejectHospitalRequest(requestId);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<HospitalResponseDto> findHospital(@RequestParam UUID hospitalId) {

        HospitalResponseDto result = hospitalService.findHospital(hospitalId);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/all")
    // VIEW_ALL_HOSPITALS
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<List<HospitalResponseDto>> getAllHospital() {

        List<HospitalResponseDto> result = hospitalService.getAllHospital();

        if (result.isEmpty()) {
            ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(result);
    }

    @GetMapping("/all-active")
    // VIEW_ALL_ACTIVE_HOSPITALS
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<HospitalResponseDto>> getAllActiveHospital() {

        List<HospitalResponseDto> result = hospitalService.getAllActiveHospital();

        if (result.isEmpty()) {
            ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(result);
    }

    @PutMapping("/update")
    // UPDATE_HOSPITAL_DETAILS
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.id, 'UPDATE_HOSPITAL_DETAILS')")
    public ResponseEntity<Map<String, String>> updateHospital(@RequestBody UpdateHospitalDto request) {

        hospitalService.updateHospital(request.getId(), request);

        Map<String, String> result = new HashMap<>();
        result.put("message", "Successfully Updated hospital with id: " + request.getId());

        return ResponseEntity.ok(result);
    }

    @PutMapping("/update/admin")
    // UPDATE_HOSPITAL_DETAILS
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<Map<String, String>> updateHospitalBySuperAdmin(
            @RequestBody SuperAdminUpdateHospitalDto request) {

        hospitalService.updateHospitalBySuperAdmin(request.getId(), request);
        Map<String, String> result = new HashMap<>();
        result.put("message", "Successfully Updated hospital with id: " + request.getId());

        return ResponseEntity.ok(result);
    }

    @PatchMapping("deactivate")
    // DEACTIVATE_HOSPITAL
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<Map<String, String>> deactivateHospital(@RequestBody UUID id) {

        // UUID hospitalId = UUID.fromString(id);
        hospitalService.deactivateHospital(id);

        Map<String, String> result = new HashMap<>();
        result.put("message", "Successfully deactivated hospital with id: " + id);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/fetch-stats")
    // VIEW_ADMIN_STATS
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<FetchStats> fetchStatsforSuperAdmin() {

        FetchStats response = hospitalService.fetchStatsforSuperAdmin();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-pending-requests")
    // VIEW_PENDING_HOSPITAL_REQUESTS
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<List<NewHospitalRequest>> getPendingRequests() {

        List<NewHospitalRequest> response = hospitalService.getPendingRequests();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-all-requests")
    // VIEW_ALL_HOSPITAL_REQUESTS
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN')")
    public ResponseEntity<List<NewHospitalRequest>> getAllRequests() {

        List<NewHospitalRequest> response = hospitalService.getAllRequests();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/get-roles")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<String>> getHospitalRoles(@RequestParam String hospitalId) {

        UUID id = UUID.fromString(hospitalId);

        List<String> response = hospitalService.getHospitalRoles(id);

        return ResponseEntity.ok(response);
    }


    @GetMapping("/get-doctors")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DoctorDetailsDto>> getHospitalDoctors(@RequestParam String hospitalId) {
        
        UUID id = UUID.fromString(hospitalId);

        List<DoctorDetailsDto> response = hospitalService.getHospitalDoctors(id);

        return ResponseEntity.ok(response);
    }
}
