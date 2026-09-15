package com.healthcare.backend.hospital.service;

import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.user.repository.UserRepository;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.hospital.dto.UpdateHospitalDto;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.dto.CreateHospitalDto;
import com.healthcare.backend.hospital.dto.HospitalResponseDto;
import com.healthcare.backend.hospital.dto.SuperAdminUpdateHospitalDto;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.notification.dto.CreateNotifcationDto;
import com.healthcare.backend.role.service.RoleService;
import com.healthcare.backend.user.entity.Users;

@Service
public class HospitalService {

    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private HospitalRepository hospitalRepository;
    private RoleService roleService;

    public HospitalService(HospitalRepository hospitalRepository,
            RoleService roleService, UserRepository userRepository, NotificationService notificationService) {
        this.hospitalRepository = hospitalRepository;
        this.roleService = roleService;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Auditable(
        action = "HOSPITAL_CREATED", 
        entityType = "HOSPITAL",
        entityId = "#request.name"
    )
    public Hospital createHospital(CreateHospitalDto request) {

        if (hospitalRepository.findByEmailAndStatus(request.getEmail(), HospitalStatus.ACTIVE).isPresent()) {
            throw new DuplicateResourceException("Hospital with this email already exists.");
        }

        Hospital hospital = new Hospital(
                request.getName(),
                request.getRegistrationNo(),
                request.getPhone(),
                request.getEmail(),
                request.getAddress(),
                HospitalStatus.ACTIVE);

        hospitalRepository.save(hospital);

        roleService.createDefaultRolesForHospital(hospital);

        return hospital;
    }

    public HospitalResponseDto findHospital(UUID hospitalId) {

        Hospital result = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        HospitalResponseDto dto = new HospitalResponseDto(
                result.getId(),
                result.getName(),
                result.getRegistrationNo(),
                result.getPhone(),
                result.getEmail(),
                result.getAddress(),
                result.getStatus());

        return dto;
    }

    public List<HospitalResponseDto> getAllHospital() {

        List<Hospital> hospitals = hospitalRepository.findByStatus(HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists."));

        return hospitals.stream()
                .map(hospital -> {
                    HospitalResponseDto dto = new HospitalResponseDto();
                    dto.setId(hospital.getId());
                    dto.setName(hospital.getName());
                    dto.setRegistrationNo(hospital.getRegistrationNo());
                    dto.setPhone(hospital.getPhone());
                    dto.setEmail(hospital.getEmail());
                    dto.setAddress(hospital.getAddress());
                    dto.setStatus(hospital.getStatus());
                    return dto;
                })
                .toList();
    }

    @Auditable(
        action = "HOSPITAL_DETAILS_UPDATED_BY_HOSPITAL_ADMIN", 
        entityType = "HOSPITAL", 
        entityId = "#hospitalId"
    )
    public void updateHospital(UUID hospitalId, UpdateHospitalDto hospital) {

        Hospital existing = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        if (hospital.getPhone() != null) {
            existing.setPhone(hospital.getPhone());
        }
        if (hospital.getAddress() != null) {
            existing.setAddress(hospital.getAddress());
        }

        hospitalRepository.save(existing);
    }

    @Auditable(
        action = "HOSPITAL_DETAILS_UPDATED_BY_SUPER_ADMIN", 
        entityType = "HOSPITAL", 
        entityId = "#hospitalId"
    )
    public void updateHospitalBySuperAdmin(UUID hospitalId, SuperAdminUpdateHospitalDto hospital) {

        Hospital existing = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        if (hospital.getName() != null) {
            existing.setName(hospital.getName());
        }
        if (hospital.getEmail() != null) {
            existing.setEmail(hospital.getEmail());
        }
        if (hospital.getStatus() != null) {
            existing.setStatus(hospital.getStatus());
        }

        hospitalRepository.save(existing);
    }

    @Auditable(
        action = "HOSPITAL_DEACTIVATED", 
        entityType = "HOSPITAL", 
        entityId = "#hospitalId"
    )
    public void deactivateHospital(UUID hospitalId) {
        Hospital existing = hospitalRepository
                .findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("No hospital exists with id: " + hospitalId));

        Users admin = userRepository.findHospitalAdmin(existing.getId()).orElse(null);

        if (admin != null) {
            CreateNotifcationDto notifcation = new CreateNotifcationDto(
                    admin.getId(),
                    "HOSPITAL_DEACTIVATED",
                    "Your hospital: " + existing.getName() + " has been deactivated.");
            notificationService.createNotification(notifcation);
        }

        existing.setStatus(HospitalStatus.INACTIVE);

        hospitalRepository.save(existing);
    }
}
