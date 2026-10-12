package com.healthcare.backend.common.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.common.dto.DoctorDetailsDto;
import com.healthcare.backend.common.service.DetailsService;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;

@RestController 
@RequestMapping("/details")
public class DetailsController {
    
    private DetailsService detailsService;

    public DetailsController(DetailsService detailsService){
        this.detailsService = detailsService;
    }

    @GetMapping("/doctor")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<DoctorDetailsDto>> fetchAllDoctors() {

        List<DoctorDetailsDto> response = detailsService.fetchAllDoctors();

        return ResponseEntity.ok(response);
    }
    
}
