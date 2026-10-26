package com.healthcare.backend.laboratory.controller;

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

import com.healthcare.backend.laboratory.dto.CreateLabRequestDto;
import com.healthcare.backend.laboratory.dto.CreateLabTestDto;
import com.healthcare.backend.laboratory.dto.EditLabTestDto;
import com.healthcare.backend.laboratory.dto.LabResponseDto;
import com.healthcare.backend.laboratory.dto.LabStaffDto;
import com.healthcare.backend.laboratory.dto.LabTestRequestDetailsDto;
import com.healthcare.backend.laboratory.dto.LabTestResponseDto;
import com.healthcare.backend.laboratory.dto.UpdateLabDto;
import com.healthcare.backend.laboratory.service.LaboratoryService;

@RestController
@RequestMapping("/laboratory")
public class LaboratoryController {

    private LaboratoryService laboratoryService;

    public LaboratoryController(LaboratoryService laboratoryService) {
        this.laboratoryService = laboratoryService;
    }

    @PostMapping("/create")
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#request.hospitalId, 'CREATE_LABORATORY')")
    public ResponseEntity<Map<String, String>> createLaboratory(@RequestBody CreateLabRequestDto request) {

        String result = laboratoryService.createLaboratory(request);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/get-all")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LabResponseDto>> viewAllLaboratories() {

        List<LabResponseDto> laboratories = laboratoryService.viewLaboratories();

        return ResponseEntity.ok(laboratories);
    }

    @GetMapping("/get-all-tests")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LabTestResponseDto>> viewAllLabTests() {

        List<LabTestResponseDto> tests = laboratoryService.getTests();

        return ResponseEntity.ok(tests);
    }

    @GetMapping("/hospital")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LabResponseDto>> viewHospitalLabs(@RequestParam String hospitalId) {

        UUID id = UUID.fromString(hospitalId);
        List<LabResponseDto> laboratories = laboratoryService.viewHospitalLabs(id);

        return ResponseEntity.ok(laboratories);
    }

    @GetMapping("/get/{name}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<LabResponseDto> findLaboratory(@RequestParam String name) {

        LabResponseDto response = laboratoryService.findLaboratory(name);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/deactivate")
    @PreAuthorize("@hospitalSecurity.canDeactivateLab(#labId)")
    public ResponseEntity<Map<String, String>> deactivateLaboratory(@RequestParam UUID labId) {

        laboratoryService.deactivateLaboratory(labId);

        Map<String, String> response = new HashMap<>();
        response.put("message", labId + "Laboratory deactivated.");

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/activate")
    @PreAuthorize("@hospitalSecurity.canDeactivateLab(#labId)")
    public ResponseEntity<Map<String, String>> activateLaboratory(@RequestParam UUID labId) {

        laboratoryService.activateLaboratory(labId);

        Map<String, String> response = new HashMap<>();
        response.put("message", labId + "Laboratory activated.");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/lab-test/add")
    @PreAuthorize("@hospitalSecurity.canAddOrRemoveLabTest(#request.labId, 'ADD_LAB_TEST')")
    public ResponseEntity<Map<String, String>> addLabTest(@RequestBody CreateLabTestDto request) {

        String result = laboratoryService.addLabTest(request);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/lab-test/remove")
    @PreAuthorize("@hospitalSecurity.canAddOrRemoveLabTest(#labTestId, 'REMOVE_LAB_TEST')")
    public ResponseEntity<Map<String, String>> removeLabTest(@RequestParam UUID labTestId) {

        String result = laboratoryService.removeLabTest(labTestId);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/tests")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LabTestResponseDto>> viewLabTests(@RequestParam UUID labId) {

        List<LabTestResponseDto> tests = laboratoryService.viewLabTests(labId);

        return ResponseEntity.ok(tests);
    }

    @PostMapping("/lab-test/update")
    @PreAuthorize("@hospitalSecurity.canAddOrRemoveLabTest(#data.labTestId, 'EDIT_LAB_TEST')")
    public ResponseEntity<Map<String, String>> updateLabTest(@RequestBody EditLabTestDto data) {

        String result = laboratoryService.updateLabTest(data);

        Map<String, String> response = new HashMap<>();
        response.put("message", result);

        return ResponseEntity.ok(response);
    }

    
    @GetMapping("/staff")
    public ResponseEntity<List<LabStaffDto>> getLabStaffDetails(@RequestParam UUID labId) {

        List<LabStaffDto> response = laboratoryService.getLabStaffDetails(labId);
        
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/edit")
    public ResponseEntity<Map<String, String>> editLab(@RequestBody UpdateLabDto request) {

        laboratoryService.editLaboratory(request);
        Map<String, String> result = new HashMap<>();
        result.put("message", "Laboratory updated");

        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/get-test-requests")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<LabTestRequestDetailsDto>> getTestRequests(@RequestBody List<UUID> labIds) {

        List<LabTestRequestDetailsDto> response = laboratoryService.getTestRequests(labIds);
        
        return ResponseEntity.ok(response);
    }
    
}
