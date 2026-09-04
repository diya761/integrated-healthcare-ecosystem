package com.healthcare.backend.hospital.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.hospital.dto.HospitalJoinDto;
import com.healthcare.backend.hospital.dto.HospitalJoinResponseDto;
import com.healthcare.backend.hospital.service.HospitalJoinService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;


@RestController
@RequestMapping("/join-hospital")
public class HospitalJoinController {

    private HospitalJoinService hospitalJoinService;

    public HospitalJoinController(HospitalJoinService hospitalJoinService){
        this.hospitalJoinService = hospitalJoinService;
    }

    @PostMapping
    public ResponseEntity<HospitalJoinResponseDto> joinHospital(@RequestBody HospitalJoinDto request) {
        
        HospitalJoinResponseDto response = hospitalJoinService.joinHospital(request);

        return ResponseEntity.ok(response);
    }
    

}
