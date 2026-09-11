package com.healthcare.backend.medicine.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.medicine.dto.MedicineRequestDto;
import com.healthcare.backend.medicine.entity.Medicine;
import com.healthcare.backend.medicine.repository.MedicineRepository;

@Service 
public class MedicineService {

    private MedicineRepository medicineRepository;

    public MedicineService(MedicineRepository medicineRepository){
        this.medicineRepository = medicineRepository;
    }

    public Medicine creatMedicine(MedicineRequestDto request){

        Medicine medicine = new Medicine();
        medicine.setGenericName(request.getGenericName());
        medicine.setBrandName(request.getBrandName());
        medicine.setDosageForm(request.getDosageForm());
        medicine.setManufacturer(request.getManufacturer());
        medicine.setStrength(request.getStrength());
        medicine.setRequiresPrescription(request.isRequiresPrescription());

        return medicineRepository.save(medicine);
    }

    public Medicine viewMedicine(UUID medicineId){

        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(
            () -> new RuntimeException("No such medicine exists.")
        );

        return medicine;
    }

    public List<Medicine> viewAllMedicine(){

        List<Medicine> medicines = medicineRepository.findAll();

        return medicines;
    }

    public Medicine updateMedicine(UUID medicineId, MedicineRequestDto request){

        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(
            () -> new RuntimeException("No such medicine exists.")
        );

        medicine.setGenericName(request.getGenericName());
        medicine.setBrandName(request.getBrandName());
        medicine.setDosageForm(request.getDosageForm());
        medicine.setManufacturer(request.getManufacturer());
        medicine.setStrength(request.getStrength());
        medicine.setRequiresPrescription(request.isRequiresPrescription());

        medicineRepository.save(medicine);

        return medicine;
    }

    public String removeMedicine(UUID medicineId){

        Medicine medicine = medicineRepository.findById(medicineId).orElseThrow(
            () -> new RuntimeException("No such medicine exists.")
        );

        medicineRepository.delete(medicine);

        return "Medicine removed successfully.";
    }



}
