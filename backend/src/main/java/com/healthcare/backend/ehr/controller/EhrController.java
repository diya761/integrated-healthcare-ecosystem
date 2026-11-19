package com.healthcare.backend.ehr.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.ehr.dto.EhrRequestDto;
import com.healthcare.backend.ehr.dto.EhrResponseDto;
import com.healthcare.backend.ehr.service.EhrService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/ehr")
public class EhrController {

    private EhrService ehrService;

    public EhrController(EhrService ehrService) 
    {
        this.ehrService = ehrService;
    }
    
    @PostMapping("/create")
    // Only doctor can create ehr, ehr auto-generated for without-appointment Lab-patients
    @PreAuthorize("@hospitalSecurity.canCreateEhr(#request.appointmentId, 'CREATE_EHR')")
    public ResponseEntity<EhrResponseDto> createEhr(@RequestBody EhrRequestDto request) {
        
        EhrResponseDto response = ehrService.createEhr(request);
        
        return ResponseEntity.ok(response);
    }

    @PutMapping("/edit")
    // Only doctor can edit ehr, ehr auto-generated for without-appointment Lab-patients
    @PreAuthorize("@hospitalSecurity.canEditEhr(#ehrId)")
    public ResponseEntity<EhrResponseDto> editEhr(@RequestParam UUID ehrId, @RequestBody EhrRequestDto request) {
        
        EhrResponseDto response = ehrService.editEhr(ehrId, request);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-patient-ehrs")
    // Doctor and Patient itself can view ehrs of particular patients VIEW_PATIENT_EHR
    @PreAuthorize("@hospitalSecurity.canViewEhr(#patientId)")
    public ResponseEntity<List<EhrResponseDto>> viewPatientEhrs(@RequestParam UUID patientId) {
        
        List<EhrResponseDto> ehrs = ehrService.viewPatientEhrs(patientId);

        return ResponseEntity.ok(ehrs);
    }

    @GetMapping("/view")
    // Only doctor can create ehr, ehr auto-generated for without-appointment Lab-patients
    @PreAuthorize("@hospitalSecurity.canCreateEhr(#appointmentId, 'VIEW_EHR')")
    public ResponseEntity<EhrResponseDto> viewEhr(@RequestParam UUID appointmentId) {
        
        EhrResponseDto ehr = ehrService.viewEhr(appointmentId);

        return ResponseEntity.ok(ehr);
    }

}
