package com.healthcare.backend.medicine.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.medicine.dto.MedicineRequestDto;
import com.healthcare.backend.medicine.entity.Medicine;
import com.healthcare.backend.medicine.service.MedicineService;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController 
@RequestMapping("/medicine")
public class MedicineController {

    private MedicineService medicineService;

    public MedicineController(MedicineService medicineService){
        this.medicineService = medicineService;
    }

    @PostMapping("/add")
    @PreAuthorize("@hospitalSecurity.isMedicineHead()")
    public ResponseEntity<Medicine> addMedicine(@RequestBody MedicineRequestDto request) {
        
        Medicine response = medicineService.createMedicine(request);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/view")
    @PreAuthorize("@hospitalSecurity.isMedicineHead() or @hospitalSecurity.isPharmacyManager()")
    public ResponseEntity<Medicine> viewMedicine(@RequestParam UUID medicineId) {

        Medicine response = medicineService.viewMedicine(medicineId);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/view-all")
    @PreAuthorize("@hospitalSecurity.isMedicineHead() or @hospitalSecurity.isPharmacyManager()")
    public ResponseEntity<List<Medicine>> viewAllMedicine() {

        List<Medicine> response = medicineService.viewAllMedicine();
        
        return ResponseEntity.ok(response);
    }
    
    @PutMapping("/update")
    @PreAuthorize("@hospitalSecurity.isMedicineHead()")
    public ResponseEntity<Medicine> updateMedicineDetails(@RequestParam UUID medicineId, @RequestBody MedicineRequestDto request) {

        System.out.println(request.getGenericName());
        Medicine response = medicineService.updateMedicine(medicineId, request);
        
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/delete")
    @PreAuthorize("@hospitalSecurity.isMedicineHead()")
    public ResponseEntity<String> removeMedicine(@RequestParam UUID medicineId) {

        medicineService.removeMedicine(medicineId);
        
        return ResponseEntity.status(200).build();
    }
    

}
