package com.healthcare.backend.hospital.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.hospital.dto.UpdateHospitalDto;
import com.healthcare.backend.hospital.dto.CreateHospitalDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.service.HospitalService;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;


@RestController
@RequestMapping("/hospital")
public class HospitalController {

    private HospitalService hospitalService;

    public HospitalController(HospitalService hospitalService){
        this.hospitalService = hospitalService;
    }

    @PostMapping("/add")
    public ResponseEntity<Hospital> addHospital(@RequestBody CreateHospitalDto request) {
        
        Hospital response = hospitalService.createHospital(request);
        
        System.out.println("Hospital Created Successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/")
    public ResponseEntity<Hospital> findHospital(@RequestParam String hospitalName) {
        
        Hospital result = hospitalService.findHospital(hospitalName);

        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<Hospital>> getAllHospital() {
        
        List<Hospital> result = hospitalService.getAllHospital();

        if(result.isEmpty()){
            ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(result);
    }


    @PutMapping("update/{name}")
    public ResponseEntity<String> updateHospital(@PathVariable String name, @RequestBody UpdateHospitalDto request) {

        hospitalService.updateHospital(name, request);
        
        return ResponseEntity.ok("Successfully Updated hospital: " + name);
    }
    
    @PatchMapping("deactivate/{name}")
    public ResponseEntity<String> deactivateHospital(@PathVariable String name) {

        hospitalService.deactivateHospital(name);
        
        return ResponseEntity.ok("Successfully deactivated hospital: " + name);
    }
}
