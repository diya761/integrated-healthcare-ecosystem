package com.healthcare.backend.hospital.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.hospital.dto.HospitalJoinDto;
import com.healthcare.backend.hospital.dto.HospitalJoinResponseDto;
import com.healthcare.backend.hospital.service.HospitalJoinService;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/join-hospital")
public class HospitalJoinController {

    private HospitalJoinService hospitalJoinService;

    public HospitalJoinController(HospitalJoinService hospitalJoinService){
        this.hospitalJoinService = hospitalJoinService;
    }

    @PostMapping("/request")
    // Any authenticated system user can submit a join request to any hospital
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<String> joinHospitalRequest(@RequestBody HospitalJoinDto request) {
        
        hospitalJoinService.joinHospitalRequest(request);

        return ResponseEntity.ok("Hospital Join request sent to the Admin");
    }
    

    @PostMapping("/approve/{requestId}")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN') or @hospitalSecurity.canAdminApproveRequest(#requestId)")
    public ResponseEntity<HospitalJoinResponseDto> joinHospitalApproved(
                                @PathVariable UUID requestId) {
        
        HospitalJoinResponseDto response = hospitalJoinService.joinHospital(requestId);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/reject/{requestId}")
    @PreAuthorize("hasAuthority('ROLE_SUPER_ADMIN') or @hospitalSecurity.canAdminApproveRequest(#requestId)")
    public ResponseEntity<String> joinHospitalReject(
                                @PathVariable UUID requestId) {
        
        String response = hospitalJoinService.rejectJoinRequest(requestId);

        return ResponseEntity.ok(response);
    }
}
