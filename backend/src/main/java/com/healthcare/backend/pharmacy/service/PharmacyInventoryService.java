package com.healthcare.backend.pharmacy.service;

import com.healthcare.backend.medicine.repository.MedicineRepository;
import com.healthcare.backend.pharmacy.repository.PharmacyInventoryItemRepository;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.medicine.entity.Medicine;
import com.healthcare.backend.pharmacy.dto.EditPharmacyInventoryItemRequestDto;
import com.healthcare.backend.pharmacy.dto.InventoryItemResponseDto;
import com.healthcare.backend.pharmacy.dto.PharmacyInventoryItemRequestDto;
import com.healthcare.backend.pharmacy.dto.PharmacyInventoryResponseDto;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventory;
import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;
import com.healthcare.backend.pharmacy.repository.PharmacyInventoryRepository;

@Service
public class PharmacyInventoryService {

        private final PharmacyInventoryItemRepository pharmacyInventoryItemRepository;
        private final MedicineRepository medicineRepository;
        private final PharmacyRepository pharmacyRepository;
        private PharmacyInventoryRepository pharmacyInventoryRepository;

        public PharmacyInventoryService(
                        PharmacyInventoryRepository pharmacyInventoryRepository,
                        PharmacyRepository pharmacyRepository,
                        MedicineRepository medicineRepository,
                        PharmacyInventoryItemRepository pharmacyInventoryItemRepository) {
                this.pharmacyInventoryRepository = pharmacyInventoryRepository;
                this.pharmacyRepository = pharmacyRepository;
                this.medicineRepository = medicineRepository;
                this.pharmacyInventoryItemRepository = pharmacyInventoryItemRepository;
        }

        @Auditable(action = "PHARMACY_INVENTORY_ITEM_ADDED", entityType = "PHARMACY", entityId = "#pharmacyId")
        public InventoryItemResponseDto addInventoryItem(
                        UUID pharmacyId,
                        PharmacyInventoryItemRequestDto request) {

                Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));
                System.out.println(pharmacy.getName());
                PharmacyInventory inventory = pharmacyInventoryRepository.findByPharmacy(pharmacy)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy inventory exists."));
                System.out.println(inventory.getId());
                Medicine medicine = medicineRepository.findById(request.getMedicineId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such medicine exists."));
                System.out.println(request.getRestockIndicatorLevel());
                System.out.println(request.getStockQuantity());
                System.out.println(request.getUnitPrice());

                PharmacyInventoryItem item = new PharmacyInventoryItem();
                item.setPharmacyInventory(inventory);
                item.setMedicine(medicine);
                item.setStockQuantity(request.getStockQuantity());
                item.setUnitPrice(request.getUnitPrice());
                item.setRestockIndicatorLevel(request.getRestockIndicatorLevel());
                item.setLastRestockedDate(request.getLastRestockedDate());
                item.setShelfLocation(request.getShelfLocation());

                PharmacyInventoryItem savedItem = pharmacyInventoryItemRepository.save(item);

                inventory.getItems().add(savedItem);

                return new InventoryItemResponseDto(
                                savedItem.getId(),
                                savedItem.getPharmacyInventory().getPharmacy().getName(),
                                item.getMedicine().getId(),
                                savedItem.getMedicine().getGenericName(),
                                savedItem.getStockQuantity(),
                                savedItem.getRestockIndicatorLevel(),
                                savedItem.getShelfLocation(),
                                savedItem.getUnitPrice(),
                                savedItem.getLastRestockedDate());

        }

        @Auditable(action = "PHARMACY_INVENTORY_ITEM_REMOVED", entityType = "PHARMACY_INVENTORY_ITEM", entityId = "#itemId")
        @Transactional
        public void removeInventoryItem(UUID itemId) {

                PharmacyInventoryItem item = pharmacyInventoryItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such inventory item exists."));

                PharmacyInventory inventory = item.getPharmacyInventory();

                inventory.getItems().remove(item);

                pharmacyInventoryRepository.save(inventory);

                pharmacyInventoryItemRepository.delete(item);
        }

        public PharmacyInventoryResponseDto viewInventory(UUID pharmacyId) {
                Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                PharmacyInventory inventory = pharmacyInventoryRepository.findByPharmacy(pharmacy)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy inventory exists."));

                return new PharmacyInventoryResponseDto(
                                inventory.getPharmacy().getName(),
                                inventory.getPharmacy().getHospital().getName(),
                                inventory.getItems().stream().map(item -> new InventoryItemResponseDto(
                                                item.getId(),
                                                inventory.getPharmacy().getName(),
                                                item.getMedicine().getId(),
                                                item.getMedicine().getGenericName(),
                                                item.getStockQuantity(),
                                                item.getRestockIndicatorLevel(),
                                                item.getShelfLocation(),
                                                item.getUnitPrice(),
                                                item.getLastRestockedDate())).toList());
        }

        @Auditable(action = "PHARMACY_INVENTORY_ITEM_EDITED", entityType = "PHARMACY_INVENTORY_ITEM", entityId = "#itemId")
        public InventoryItemResponseDto editInventoryItem(UUID itemId,
                        EditPharmacyInventoryItemRequestDto request) {

                PharmacyInventoryItem item = pharmacyInventoryItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such inventory item exists."));

                Medicine medicine = medicineRepository.findById(request.getMedicineId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such medicine exists."));

                item.setMedicine(medicine);
                item.setUnitPrice(request.getUnitPrice());
                item.setRestockIndicatorLevel(request.getRestockIndicatorLevel());
                item.setShelfLocation(request.getShelfLocation());

                item.setStockQuantity(request.getStockQuantity());
                item.setLastRestockedDate(request.getLastRestockedDate());

                PharmacyInventoryItem savedItem = pharmacyInventoryItemRepository.save(item);

                return new InventoryItemResponseDto(
                                savedItem.getId(),
                                savedItem.getPharmacyInventory().getPharmacy().getName(),
                                item.getMedicine().getId(),
                                savedItem.getMedicine().getGenericName(),
                                savedItem.getStockQuantity(),
                                savedItem.getRestockIndicatorLevel(),
                                savedItem.getShelfLocation(),
                                savedItem.getUnitPrice(),
                                savedItem.getLastRestockedDate());

        }

        @Auditable(action = "PHARMACY_INVENTORY_ITEM_RESTOCKED", entityType = "PHARMACY_INVENTORY_ITEM", entityId = "#itemId")
        public InventoryItemResponseDto restockInventoryItem(UUID itemId, Long stockQuantity) {
                PharmacyInventoryItem item = pharmacyInventoryItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such inventory item exists."));

                item.setStockQuantity(stockQuantity);
                item.setLastRestockedDate(LocalDate.now());

                PharmacyInventoryItem savedItem = pharmacyInventoryItemRepository.save(item);

                return new InventoryItemResponseDto(
                                savedItem.getId(),
                                savedItem.getPharmacyInventory().getPharmacy().getName(),
                                item.getMedicine().getId(),
                                savedItem.getMedicine().getGenericName(),
                                savedItem.getStockQuantity(),
                                savedItem.getRestockIndicatorLevel(),
                                savedItem.getShelfLocation(),
                                savedItem.getUnitPrice(),
                                savedItem.getLastRestockedDate());
        }
}
