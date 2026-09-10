package com.healthcare.backend.laboratory.service;

import com.healthcare.backend.laboratory.dto.CreateLabRequestDto;
import com.healthcare.backend.laboratory.dto.CreateLabTestDto;
import com.healthcare.backend.laboratory.dto.LabResponseDto;
import com.healthcare.backend.laboratory.entity.LabTest;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LabTestRepository;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.hospital.repository.HospitalRepository;

@Service 
public class LaboratoryService {
    private final HospitalRepository hospitalRepository;
    private final LaboratoryRepository laboratoryRepository;
    private final LabTestRepository labTestRepository;

    public LaboratoryService(
        LaboratoryRepository laboratoryRepository, 
        HospitalRepository hospitalRepository,
        LabTestRepository labTestRepository)
    {
        this.laboratoryRepository = laboratoryRepository;
        this.hospitalRepository = hospitalRepository;
        this.labTestRepository = labTestRepository;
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

        List<LabTest> tests = new ArrayList<>();

        for(CreateLabTestDto test: request.getTests()){
            LabTest labTest = new LabTest();
            labTest.setName(test.getName());
            labTest.setDesription(test.getDesription());
            labTest.setPrice(test.getPrice());
            labTest.setLab(laboratory);

            tests.add(labTestRepository.save(labTest));
        }

        laboratory.setTests(tests);

        laboratoryRepository.save(saved);

        return "laboratory created with id: " + saved.getId();

    }

    public LabResponseDto findLaboratory(String name){

        Laboratory laboratory = laboratoryRepository.findByNameAndActiveTrue(name)
                                    .orElseThrow(() -> new RuntimeException("No such active laboratory exists."));

        return new LabResponseDto(
            laboratory.getId(),
            laboratory.getName(),
            laboratory.getHospital().getName(),
            laboratory.getTests().stream().map(test -> test.getName()).toList()
        );
    }

    public List<LabResponseDto> viewLaboratories(){

        List<Laboratory> laboratories = laboratoryRepository.findByActive(true);

        return laboratories.stream()
                .map(lab -> 
                    new LabResponseDto(
                        lab.getId(),
                        lab.getName(),
                        lab.getHospital().getName(),
                        lab.getTests().stream().map(test -> test.getName()).toList()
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

    public String addLabTest(UUID labId, CreateLabTestDto request){

        Laboratory lab = laboratoryRepository.findById(labId).orElseThrow(
            () -> new RuntimeException("No such laboraory exists.")
        );

        LabTest test = new LabTest();
        test.setLab(lab);
        test.setName(request.getName());
        test.setDesription(request.getDesription());
        test.setPrice(request.getPrice());

        LabTest saved = labTestRepository.save(test);

        return "Lab test: " + saved.getName() + " added successfully to Lab: " + lab.getName();
    }

    public String removeLabTest(UUID labTestId){

        LabTest test = labTestRepository.findById(labTestId).orElseThrow(
            () -> new RuntimeException("No such lab test exists.")
        );

        Laboratory lab = test.getLab();

        lab.getTests().remove(test);
        laboratoryRepository.save(lab);

        test.setLab(null);
        labTestRepository.save(test);

        return "Lab Test removed successfuly";
    }
}
