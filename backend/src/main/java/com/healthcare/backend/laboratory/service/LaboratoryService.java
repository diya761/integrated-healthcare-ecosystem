package com.healthcare.backend.laboratory.service;

import com.healthcare.backend.laboratory.dto.CreateLabRequestDto;
import com.healthcare.backend.laboratory.dto.LabResponseDto;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;

import java.util.List;

import com.healthcare.backend.hospital.repository.HospitalRepository;

public class LaboratoryService {
    private final HospitalRepository hospitalRepository;
    private LaboratoryRepository laboratoryRepository;

    public LaboratoryService(LaboratoryRepository laboratoryRepository, 
                    HospitalRepository hospitalRepository){
        this.laboratoryRepository = laboratoryRepository;
        this.hospitalRepository = hospitalRepository;
    }

    public String createLaboratory(CreateLabRequestDto request){

        if(request.getName() == null || request.getHospitalId() == null){
            throw new RuntimeException("laboratory name or Hospital Id can't be null.");
        }

        Laboratory laboratory = new Laboratory();
        laboratory.setName(request.getName());
        laboratory.setHospital(hospitalRepository
                        .findById(request.getHospitalId())
                        .orElseThrow(() -> new RuntimeException("No hospital exists with id: " + request.getHospitalId())));
        
        Laboratory saved = laboratoryRepository.save(laboratory);

        return "laboratory created with id: " + saved.getId();

    }

    public LabResponseDto findLaboratory(String name){

        Laboratory laboratory = laboratoryRepository.findByNameAndActiveTrue(name)
                                    .orElseThrow(() -> new RuntimeException("No such active laboratory exists."));

        return new LabResponseDto(
            laboratory.getId(),
            laboratory.getName(),
            laboratory.getHospital().getName()
        );
    }

    public List<LabResponseDto> viewLaboratories(){

        List<Laboratory> laboratories = laboratoryRepository.findByActive(true);

        return laboratories.stream()
                .map(lab -> 
                    new LabResponseDto(
                        lab.getId(),
                        lab.getName(),
                        lab.getHospital().getName()
                    )
                )
                .toList();
    }

    public void deactivateLaboratory(String name){

        Laboratory laboratory = laboratoryRepository.findByNameAndActiveTrue(name)
                                .orElseThrow(() -> 
                                new RuntimeException("No such active laboratory exists."));

        laboratory.setActive(false);
        laboratoryRepository.save(laboratory);
    }
}
