package com.healthcare.backend.hospital.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.hospital.dto.HospitalJoinDto;
import com.healthcare.backend.hospital.dto.HospitalJoinRequestViewDto;
import com.healthcare.backend.hospital.dto.HospitalJoinResponseDto;
import com.healthcare.backend.hospital.enums.HospitalJoinRequestStatus;
import com.healthcare.backend.hospital.service.HospitalJoinService;

@RestController
@RequestMapping("/join-hospital")
public class HospitalJoinController {

    private HospitalJoinService hospitalJoinService;

    public HospitalJoinController(HospitalJoinService hospitalJoinService) {
        this.hospitalJoinService = hospitalJoinService;
    }

    @PostMapping("/request")
    // Any authenticated system user can submit a join request to any hospital CREATE_HOSPITAL_JOIN_REQUEST
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> joinHospitalRequest(@RequestBody HospitalJoinDto request) {

        hospitalJoinService.joinHospitalRequest(request);
        Map<String, String> result = new HashMap<>();
        result.put("message", "Hospital Join request sent to the Admin");

        return ResponseEntity.ok(result);
    }

    @GetMapping("/view-requests")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#hospitalId, 'VIEW_JOIN_REQUESTS')")
    public ResponseEntity<List<HospitalJoinRequestViewDto>> viewRequests(
            @RequestParam(required = false) HospitalJoinRequestStatus status,
            @RequestParam UUID hospitalId) {

        List<HospitalJoinRequestViewDto> response = hospitalJoinService.viewRequests(status, hospitalId);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/approve")
    @PreAuthorize("@hospitalSecurity.canAdminApproveRequest(#requestId, 'APPROVE_HOSPITAL_JOIN_REQUEST')")
    public ResponseEntity<HospitalJoinResponseDto> joinHospitalApproved(
            @RequestParam String requestId) {

        UUID id = UUID.fromString(requestId);
        HospitalJoinResponseDto response = hospitalJoinService.joinHospital(id);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/reject")
    @PreAuthorize("@hospitalSecurity.canAdminApproveRequest(#requestId, 'REJECT_HOSPITAL_JOIN_REQUEST')")
    public ResponseEntity<Map<String, String>> joinHospitalReject(
            @RequestParam String requestId) {

        UUID id = UUID.fromString(requestId);
        String response = hospitalJoinService.rejectJoinRequest(id);
        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/remove-role")
    // REMOVE_USER_HOSPITAL_ROLE
    @PreAuthorize("@hospitalSecurity.canAdminRemoveUserRole(#identityId)")
    public ResponseEntity<Map<String, String>> removeUserRole(
            @RequestParam UUID identityId) {

        String response = hospitalJoinService.removeUserRole(identityId);

        Map<String, String> result = new HashMap<>();
        result.put("message", response);

        return ResponseEntity.ok(result);
    }
}
