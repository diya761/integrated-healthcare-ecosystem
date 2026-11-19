package com.healthcare.backend.leave.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.leave.dto.LeaveApplyDto;
import com.healthcare.backend.leave.dto.LeaveResponseDto;
import com.healthcare.backend.leave.service.LeaveService;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.GetMapping;

@RestController 
@RequestMapping("/leave")
public class LeaveController {

    private LeaveService leaveService;

    public LeaveController(LeaveService leaveService){
        this.leaveService = leaveService;
    }

    @PostMapping("/apply")
    // Doctor, Lab Staff, Receptionist, PharmacyManager, PharmacyStaff can apply for leave
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'APPLY_FOR_LEAVE')")
    public ResponseEntity<String> applyForLeave(@RequestBody LeaveApplyDto request) {

        leaveService.applyForLeave(request);

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/approve")
    // Only Hospital Admin can approve their hospital staff's leaves
    @PreAuthorize("@hospitalSecurity.canHandleLeaves(#leaveId, 'APPROVE_LEAVE')")
    public ResponseEntity<String> approveLeave(@RequestParam UUID leaveId) {

        leaveService.approveLeave(leaveId);
        
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/reject")
    // Only Hospital Admin can reject their hospital staff's leaves
    @PreAuthorize("@hospitalSecurity.canHandleLeaves(#leaveId, 'REJECT_LEAVE')")
    public ResponseEntity<String> rejectLeave(@RequestParam UUID leaveId) {

        leaveService.rejectLeave(leaveId);
        
        return ResponseEntity.ok().build();
    }

    @GetMapping("/hospital/view-all")
    // Only Hospital Admin can view their hospital staff's all leaves
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#hospitalId, 'VIEW_ALL_HOSPITAL_LEAVES')")
    public ResponseEntity<List<LeaveResponseDto>> viewAllHospitalLeaves(
        @RequestParam UUID hospitalId) {

        List<LeaveResponseDto> response = leaveService.viewAllHospitalLeaves(hospitalId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-all")
    // Users can view their own leaves
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LeaveResponseDto>> viewAllMyLeaves() {

        List<LeaveResponseDto> response = leaveService.viewAllMyLeaves();

        return ResponseEntity.ok(response);
    }


    @PatchMapping("/cancel")
    // Users can cancel their own leaves
    @PreAuthorize("@hospitalSecurity.manageOwnLeaves(#leaveId,'CANCEL_MY_LEAVE')")
    public ResponseEntity<String> cancelLeave(@RequestParam UUID leaveId) {

        leaveService.cancelLeave(leaveId);
        
        return ResponseEntity.ok().build();
    }
}
