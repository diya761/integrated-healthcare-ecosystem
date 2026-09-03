package com.healthcare.backend.hospital.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.healthcare.backend.hospital.dto.UpdateHospitalDto;
import com.healthcare.backend.hospital.dto.createHospitalDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;

@Service
public class HospitalService {

    private HospitalRepository hospitalRepository;

    public HospitalService(HospitalRepository hospitalRepository){
        this.hospitalRepository = hospitalRepository;
    }

    public Hospital createHospital(createHospitalDto request){

        if(hospitalRepository.findByEmailAndStatus(request.getEmail(), HospitalStatus.ACTIVE).isPresent()){
            throw new RuntimeException("Hospital with this email already exists.");
        }

        Hospital hospital = new Hospital(
            request.getName(),
            request.getRegistrationNo(),
            request.getPhone(),
            request.getEmail(),
            request.getAddress(),
            HospitalStatus.ACTIVE,
            LocalDateTime.now(),
            LocalDateTime.now()
        );
        
        hospitalRepository.save(hospital);
        return hospital;
    } 


    public Hospital findHospital(String hospitalName){

        Hospital result = hospitalRepository
                            .findByNameAndStatus(hospitalName, HospitalStatus.ACTIVE)
                            .orElseThrow(() -> 
                                new RuntimeException("No hospital exists with name: " + hospitalName));
        
        return result;            
    }

    public List<Hospital> getAllHospital(){

        List<Hospital> list = hospitalRepository.findByStatus(HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new RuntimeException("No hospital exists."));

        return list;
    }


    public void updateHospital(String name, UpdateHospitalDto hospital){

        Hospital existing = hospitalRepository
                                .findByNameAndStatus(name, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> 
                                    new RuntimeException("No hospital exists with name: " + name));

        existing.setPhone(hospital.getPhone());
        existing.setAddress(hospital.getAddress());
    }

    public void deactivateHospital(String name){
        Hospital existing = hospitalRepository
                                .findByNameAndStatus(name, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> 
                                    new RuntimeException("No hospital exists with name: " + name));

        existing.setStatus(HospitalStatus.INACTIVE);
    }
}
