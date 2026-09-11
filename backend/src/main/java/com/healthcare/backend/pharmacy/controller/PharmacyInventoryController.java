package com.healthcare.backend.pharmacy.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.pharmacy.dto.PharmacyInventoryItemRequestDto;
import com.healthcare.backend.pharmacy.dto.EditPharmacyInventoryItemRequestDto;
import com.healthcare.backend.pharmacy.dto.InventoryItemResponseDto;
import com.healthcare.backend.pharmacy.dto.PharmacyInventoryResponseDto;
import com.healthcare.backend.pharmacy.service.PharmacyInventoryService;

import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;

@RestController 
@RequestMapping("/pharmacy-inventory")
public class PharmacyInventoryController {

    private PharmacyInventoryService pharmacyInventoryService;

    public PharmacyInventoryController(
        PharmacyInventoryService pharmacyInventoryService
    ){
        this.pharmacyInventoryService = pharmacyInventoryService;
    }

    @PostMapping("/add-item")
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#pharmacyId, 'ADD_PHARMACY_INVENTORY_ITEM')")
    public ResponseEntity<InventoryItemResponseDto> addInventoryItem(
        @RequestParam UUID pharmacyId,
        @RequestBody PharmacyInventoryItemRequestDto request) {
        
        InventoryItemResponseDto response = pharmacyInventoryService.addInventoryItem(pharmacyId, request);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/remove-item")
    @PreAuthorize("@hospitalSecurity.hasPharmacyItemPermission(#itemId, 'REMOVE_PHARMACY_INVENTORY_ITEM')")
    public ResponseEntity<String> removeInventoryItem(@RequestParam UUID itemId) {
        
        String response = pharmacyInventoryService.removeInventoryItem(itemId);
        
        return ResponseEntity.ok(response);
    }

    @GetMapping("/view")
    @PreAuthorize("@hospitalSecurity.hasPharmacyPermission(#pharmacyId, 'VIEW_PHARMACY_INVENTORY')")
    public ResponseEntity<PharmacyInventoryResponseDto> viewInventory(@RequestParam UUID pharmacyId) {

        PharmacyInventoryResponseDto response = pharmacyInventoryService.viewInventory(pharmacyId);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/edit-item")
    @PreAuthorize("@hospitalSecurity.hasPharmacyItemPermission(#itemId, 'EDIT_PHARMACY_INVENTORY_ITEM')")
    public ResponseEntity<InventoryItemResponseDto> editInventoryItem(
        @RequestParam UUID itemId,
        @RequestBody EditPharmacyInventoryItemRequestDto request) {
        
        InventoryItemResponseDto response = pharmacyInventoryService.editInventoryItem(itemId, request);

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/restock-item")
    @PreAuthorize("@hospitalSecurity.hasPharmacyIemPermission(#itemId, 'RESTOCK_PHARMACY_INVENTORY_ITEM')")
    public ResponseEntity<InventoryItemResponseDto> restockInventoryItem(
        @RequestParam UUID itemId,
        @RequestParam Long stockQuantity) {
        
        InventoryItemResponseDto response = pharmacyInventoryService.restockInventoryItem(itemId, stockQuantity);

        return ResponseEntity.ok(response);
    }
  

}
