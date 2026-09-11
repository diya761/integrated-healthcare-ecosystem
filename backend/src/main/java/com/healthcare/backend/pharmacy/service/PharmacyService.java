package com.healthcare.backend.pharmacy.service;

import com.healthcare.backend.hospital.repository.HospitalRepository;

import com.healthcare.backend.pharmacy.repository.PharmacyInventoryRepository;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.pharmacy.dto.CreatePharmacyDto;
import com.healthcare.backend.pharmacy.dto.PharmacyResponseDto;
import com.healthcare.backend.pharmacy.dto.UpdatePharmacyDto;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventory;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;

@Service
public class PharmacyService {

    private final PharmacyInventoryRepository pharmacyInventoryRepository;
    private final HospitalRepository hospitalRepository;
    private PharmacyRepository pharmacyRepository;

    public PharmacyService(
            PharmacyRepository pharmacyRepository, 
            HospitalRepository hospitalRepository, PharmacyInventoryRepository pharmacyInventoryRepository
    ){
        this.pharmacyRepository = pharmacyRepository;
        this.hospitalRepository = hospitalRepository;
        this.pharmacyInventoryRepository = pharmacyInventoryRepository;
    }

    public PharmacyResponseDto createPharmacy(CreatePharmacyDto request) {

        Hospital hospital = hospitalRepository.findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No such hospital exists."));
        
        Pharmacy pharmacy = new Pharmacy();
        pharmacy.setName(request.getName());
        pharmacy.setHospital(hospital);
        pharmacy.setLicenceNumber(request.getLicenceNumber());
        pharmacy.setPhoneNumber(request.getPhoneNumber());
        pharmacy.setAddress(request.getAddress());
        pharmacy.setEmail(request.getEmail());
        pharmacy.setAdditionalDetails(request.getAdditionalDetails());
        pharmacy.setOperating_hours(request.getOperating_hours());
        pharmacy.setActive(true);

        Pharmacy saved = pharmacyRepository.save(pharmacy);

        // initialize pharmacy inventory when a pharmacy is created
        PharmacyInventory inventory = new PharmacyInventory();
        inventory.setPharmacy(saved);
        pharmacyInventoryRepository.save(inventory);


        return new PharmacyResponseDto(
                saved.getId(),
                saved.getName(),
                saved.getHospital().getName(),
                saved.getLicenceNumber(),
                saved.getPhoneNumber(),
                saved.getEmail(),
                saved.getAddress(),
                saved.getActive(),
                saved.getOperating_hours(),
                saved.getAdditionalDetails());
    }

    public PharmacyResponseDto viewPharmacy(UUID pharmacyId) {

        Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                .orElseThrow(() -> new RuntimeException("No such pharmacy exists."));

        return new PharmacyResponseDto(
                pharmacy.getId(),
                pharmacy.getName(),
                pharmacy.getHospital().getName(),
                pharmacy.getLicenceNumber(),
                pharmacy.getPhoneNumber(),
                pharmacy.getEmail(),
                pharmacy.getAddress(),
                pharmacy.getActive(),
                pharmacy.getOperating_hours(),
                pharmacy.getAdditionalDetails());

    }

    public List<PharmacyResponseDto> viewAllHospitalPharmacy(UUID hospitalId) {

        Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No such hospital exists."));

        List<Pharmacy> pharmacies = pharmacyRepository.findByHospital(hospital);

        return pharmacies.stream().map(pharmacy -> new PharmacyResponseDto(
                pharmacy.getId(),
                pharmacy.getName(),
                pharmacy.getHospital().getName(),
                pharmacy.getLicenceNumber(),
                pharmacy.getPhoneNumber(),
                pharmacy.getEmail(),
                pharmacy.getAddress(),
                pharmacy.getActive(),
                pharmacy.getOperating_hours(),
                pharmacy.getAdditionalDetails())).toList();
    }

    public List<PharmacyResponseDto> viewAllPharmacy(){
        List<Pharmacy> pharmacies = pharmacyRepository.findAll();

        return pharmacies.stream().map(pharmacy -> new PharmacyResponseDto(
                pharmacy.getId(),
                pharmacy.getName(),
                pharmacy.getHospital().getName(),
                pharmacy.getLicenceNumber(),
                pharmacy.getPhoneNumber(),
                pharmacy.getEmail(),
                pharmacy.getAddress(),
                pharmacy.getActive(),
                pharmacy.getOperating_hours(),
                pharmacy.getAdditionalDetails())).toList();
    }

    public PharmacyResponseDto updatePharmacy(UUID pharmacyId, UpdatePharmacyDto request){

        Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                .orElseThrow(() -> new RuntimeException("No such pharmacy exists."));
        
        Hospital hospital = hospitalRepository.findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                .orElseThrow(() -> new RuntimeException("No such hospital exists."));
        
        pharmacy.setName(request.getName());
        pharmacy.setHospital(hospital);
        pharmacy.setPhoneNumber(request.getPhoneNumber());
        pharmacy.setAddress(request.getAddress());
        pharmacy.setEmail(request.getEmail());
        pharmacy.setOperating_hours(request.getOperating_hours()); 
        
        Pharmacy saved = pharmacyRepository.save(pharmacy);

        return new PharmacyResponseDto(
                saved.getId(),
                saved.getName(),
                saved.getHospital().getName(),
                saved.getLicenceNumber(),
                saved.getPhoneNumber(),
                saved.getEmail(),
                saved.getAddress(),
                saved.getActive(),
                saved.getOperating_hours(),
                saved.getAdditionalDetails());
    }

    public String deactivatePharmacy(UUID pharmacyId){
        Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                .orElseThrow(() -> new RuntimeException("No such pharmacy exists."));
        
        pharmacy.setActive(false);
        pharmacyRepository.save(pharmacy);

        return "Pharmacy deactivated successfully";
    }
}
