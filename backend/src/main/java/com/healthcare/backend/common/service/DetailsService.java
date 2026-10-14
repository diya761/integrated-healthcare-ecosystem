package com.healthcare.backend.common.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.healthcare.backend.common.dto.DoctorDetailsDto;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.user.service.UserService;

@Service
public class DetailsService {

        private final UserService userService;
        private HospitalJoinRepository hospitalJoinRepository;

        public DetailsService(UserService userService, HospitalJoinRepository hospitalJoinRepository) {
                this.userService = userService;
                this.hospitalJoinRepository = hospitalJoinRepository;
        }

        public List<DoctorDetailsDto> fetchAllDoctors() {

                List<HospitalUsersIdentity> doctors = hospitalJoinRepository.findByRoleName("ROLE_DOCTOR");

                List<DoctorDetailsDto> list = new ArrayList<>();

                for (HospitalUsersIdentity doctor : doctors) {
                        DoctorDetailsDto dto = new DoctorDetailsDto();
                        System.out.println(doctor.getId());
                        System.out.println(doctor.getRole().getName());
                        dto.setDetailId(doctor.getId());
                        dto.setDoctorId(doctor.getUser().getId());
                        dto.setDoctorEmail(doctor.getUser().getEmail());
                        System.out.println(doctor.getUser().getId());
                        dto.setDoctorName(userService.viewProfile(doctor.getUser().getId()).getFirstName() + " "
                                        + userService.viewProfile(doctor.getUser().getId()).getLastName());
                        dto.setDoctorPhone(userService.viewProfile(doctor.getUser().getId()).getPhone());

                        List<Map<String, Object>> deptFees = Optional.ofNullable(doctor.getDepartmentConsultationFee())
                                        .stream()
                                        .flatMap(map -> map.entrySet().stream())
                                        .filter(entry -> entry != null && entry.getKey() != null
                                                        && entry.getValue() != null)
                                        .map(entry -> {
                                                Map<String, Object> item = new HashMap<>();
                                                item.put("deptId", entry.getKey().getId());
                                                item.put("deptName", entry.getKey().getName());
                                                item.put("fee", entry.getValue());
                                                item.put("deptStatus", entry.getKey().isActive() ? "ACTIVE" : "INACTIVE");
                                                return item;
                                        })
                                        .toList();

                        dto.setDepartmentConsulationFee(deptFees);
                        dto.setHospitalId(doctor.getHospital().getId());
                        dto.setHospitalName(doctor.getHospital().getName());
                        dto.setHospitalAddress(doctor.getHospital().getAddress());
                        dto.setHospitalEmail(doctor.getHospital().getEmail());
                        dto.setAdditionalInfo(userService.viewProfile(doctor.getUser().getId()).getMetadata());

                        list.add(dto);
                }

                return list;
        }

}
