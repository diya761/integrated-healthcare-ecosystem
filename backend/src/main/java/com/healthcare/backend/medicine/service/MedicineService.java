package com.healthcare.backend.medicine.service;

import com.healthcare.backend.pharmacy.repository.PharmacyInventoryRepository;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.medicine.dto.MedicineOption;
import com.healthcare.backend.medicine.dto.MedicineRequestDto;
import com.healthcare.backend.medicine.entity.Medicine;
import com.healthcare.backend.medicine.repository.MedicineRepository;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventory;
import com.healthcare.backend.pharmacy.entity.PharmacyInventoryItem;

@Service
public class MedicineService {

    private final PharmacyInventoryRepository pharmacyInventoryRepository;
    private final PharmacyRepository pharmacyRepository;
    private MedicineRepository medicineRepository;

    public MedicineService(MedicineRepository medicineRepository, PharmacyRepository pharmacyRepository,
            PharmacyInventoryRepository pharmacyInventoryRepository) {
        this.medicineRepository = medicineRepository;
        this.pharmacyRepository = pharmacyRepository;
        this.pharmacyInventoryRepository = pharmacyInventoryRepository;
    }

    @Auditable(action = "MEDICINE_ADDED", entityType = "MEDICINE", entityId = "#request.genericName")
    public Medicine createMedicine(MedicineRequestDto request) {

        Medicine medicine = new Medicine();
        medicine.setGenericName(request.getGenericName());
        medicine.setBrandName(request.getBrandName());
        medicine.setDosageForm(request.getDosageForm());
        medicine.setManufacturer(request.getManufacturer());
        medicine.setStrength(request.getStrength());
        medicine.setRequiresPrescription(request.isRequiresPrescription());

        return medicineRepository.save(medicine);
    }

    public Medicine viewMedicine(UUID medicineId) {

        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(
                () -> new ResourceNotFoundException("No such medicine exists."));

        return medicine;
    }

    public List<Medicine> viewAllMedicine() {

        List<Medicine> medicines = medicineRepository.findAll();

        return medicines;
    }

    @Auditable(action = "MEDICINE_DETAILS_UPDATED", entityType = "MEDICINE", entityId = "#medicineId")
    public Medicine updateMedicine(UUID medicineId, MedicineRequestDto request) {

        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(
                () -> new ResourceNotFoundException("No such medicine exists."));

        medicine.setGenericName(request.getGenericName());
        medicine.setBrandName(request.getBrandName());
        medicine.setDosageForm(request.getDosageForm());
        medicine.setManufacturer(request.getManufacturer());
        medicine.setStrength(request.getStrength());
        medicine.setRequiresPrescription(request.isRequiresPrescription());

        medicineRepository.save(medicine);

        return medicine;
    }

    @Auditable(action = "MEDICINE_REMOVED", entityType = "MEDICINE", entityId = "#medicineId")
    public void removeMedicine(UUID medicineId) {

        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(
                () -> new ResourceNotFoundException("No such medicine exists."));

        medicineRepository.delete(medicine);
    }

    public MedicineOption isMedicineInStock(UUID medicineId, UUID pharmacyId) {

        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(
                () -> new ResourceNotFoundException("No such medicine exists."));

        Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

        PharmacyInventory inventory = pharmacyInventoryRepository.findByPharmacy(pharmacy)
                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy inventory exists."));

        List<PharmacyInventoryItem> items = inventory.getItems();

        for (PharmacyInventoryItem item : items) {
            if (item.getMedicine().equals(medicine)) {
                if (item.getStockQuantity() >= item.getRestockIndicatorLevel()) {
                    return new MedicineOption(item.getId(), "In Stock", item.getUnitPrice());
                } else if (item.getStockQuantity() == 0) {
                    return new MedicineOption(item.getId(), "Out of Stock", item.getUnitPrice());
                } else {
                    return new MedicineOption(item.getId(), "Last " + item.getStockQuantity() + " units left", item.getUnitPrice());
                }
            }else{
                continue;
            }

        }
        return null;
    }
}
