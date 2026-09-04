package com.healthcare.backend.hospital.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.healthcare.backend.hospital.dto.UpdateHospitalDto;
import com.healthcare.backend.hospital.dto.CreateHospitalDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.role.entity.Role;

@Service
public class HospitalService {

    private HospitalRepository hospitalRepository;

    public HospitalService(HospitalRepository hospitalRepository){
        this.hospitalRepository = hospitalRepository;
    }

    public Hospital createHospital(CreateHospitalDto request){

        if(hospitalRepository.findByEmailAndStatus(request.getEmail(), HospitalStatus.ACTIVE).isPresent()){
            throw new RuntimeException("Hospital with this email already exists.");
        }

        Hospital hospital = new Hospital(
            request.getName(),
            request.getRegistrationNo(),
            request.getPhone(),
            request.getEmail(),
            request.getAddress(),
            HospitalStatus.ACTIVE
        );
        
        hospitalRepository.save(hospital);

        // Add role HospitalAdmin to every hospital when created
        Role role1 = new Role();
        role1.setName("ROLE_HOSPITAL_ADMIN");
        role1.setHospital(hospital);

        // Add role Patient to every hospital when created
        Role role2 = new Role();
        role2.setName("ROLE_PATIENT");
        role2.setHospital(hospital);

        // Add role Doctor to every hospital when created
        Role role3 = new Role();
        role3.setName("ROLE_DOCTOR");
        role3.setHospital(hospital);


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
