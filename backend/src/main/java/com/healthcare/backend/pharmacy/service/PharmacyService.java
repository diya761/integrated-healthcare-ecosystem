package com.healthcare.backend.pharmacy.service;

import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.pharmacy.repository.PharmacyInventoryRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;
import com.healthcare.backend.user.service.UserService;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.pharmacy.dto.CreatePharmacyDto;
import com.healthcare.backend.pharmacy.dto.PharmacyResponseDto;
import com.healthcare.backend.pharmacy.dto.PharmacyStaffDto;
import com.healthcare.backend.pharmacy.dto.UpdatePharmacyDto;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.entity.PharmacyInventory;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;

@Service
public class PharmacyService {

        private final UserRepository userRepository;
        private final UserService userService;
        private final NotificationService notificationService;
        private final HospitalJoinRepository hospitalJoinRepository;
        private final PharmacyInventoryRepository pharmacyInventoryRepository;
        private final HospitalRepository hospitalRepository;
        private PharmacyRepository pharmacyRepository;

        public PharmacyService(
                        PharmacyRepository pharmacyRepository,
                        HospitalRepository hospitalRepository, PharmacyInventoryRepository pharmacyInventoryRepository,
                        HospitalJoinRepository hospitalJoinRepository, NotificationService notificationService,
                        UserService userService, UserRepository userRepository) {
                this.pharmacyRepository = pharmacyRepository;
                this.hospitalRepository = hospitalRepository;
                this.pharmacyInventoryRepository = pharmacyInventoryRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.notificationService = notificationService;
                this.userService = userService;
                this.userRepository = userRepository;
        }

        @Auditable(action = "PHARMACY_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public PharmacyResponseDto createPharmacy(CreatePharmacyDto request) {

                Hospital hospital = hospitalRepository.findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such hospital exists."));

                if (pharmacyRepository.existsByLicenceNumber(request.getLicenceNumber())) {
                        throw new DuplicateResourceException("Pharmacy with this licence number already exists");
                }
                Pharmacy pharmacy = new Pharmacy();
                pharmacy.setName(request.getName());
                pharmacy.setHospital(hospital);
                pharmacy.setLicenceNumber(request.getLicenceNumber());
                pharmacy.setPhoneNumber(request.getPhoneNumber());
                pharmacy.setAddress(request.getAddress());
                pharmacy.setEmail(request.getEmail());
                pharmacy.setAdditionalDetails(request.getAdditionalDetails());
                pharmacy.setOperatingHours(request.getOperatingHours());
                pharmacy.setActive(true);

                Pharmacy saved = pharmacyRepository.save(pharmacy);

                // initialize pharmacy inventory when a pharmacy is created
                PharmacyInventory inventory = new PharmacyInventory();
                inventory.setPharmacy(saved);
                pharmacyInventoryRepository.save(inventory);

                return new PharmacyResponseDto(
                                saved.getId(),
                                saved.getName(),
                                saved.getHospital().getId(),
                                saved.getHospital().getName(),
                                saved.getLicenceNumber(),
                                saved.getPhoneNumber(),
                                saved.getEmail(),
                                saved.getAddress(),
                                saved.getActive(),
                                saved.getOperatingHours(),
                                saved.getAdditionalDetails());
        }

        public PharmacyResponseDto viewPharmacy(UUID pharmacyId) {

                Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                return new PharmacyResponseDto(
                                pharmacy.getId(),
                                pharmacy.getName(),
                                pharmacy.getHospital().getId(),
                                pharmacy.getHospital().getName(),
                                pharmacy.getLicenceNumber(),
                                pharmacy.getPhoneNumber(),
                                pharmacy.getEmail(),
                                pharmacy.getAddress(),
                                pharmacy.getActive(),
                                pharmacy.getOperatingHours(),
                                pharmacy.getAdditionalDetails());

        }

        public List<PharmacyResponseDto> viewAllHospitalPharmacy(UUID hospitalId) {

                Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such hospital exists."));

                List<Pharmacy> pharmacies = pharmacyRepository.findByHospital(hospital);

                return pharmacies.stream().map(pharmacy -> new PharmacyResponseDto(
                                pharmacy.getId(),
                                pharmacy.getName(),
                                pharmacy.getHospital().getId(),
                                pharmacy.getHospital().getName(),
                                pharmacy.getLicenceNumber(),
                                pharmacy.getPhoneNumber(),
                                pharmacy.getEmail(),
                                pharmacy.getAddress(),
                                pharmacy.getActive(),
                                pharmacy.getOperatingHours(),
                                pharmacy.getAdditionalDetails())).toList();
        }

        public List<PharmacyResponseDto> viewAllPharmacy() {
                List<Pharmacy> pharmacies = pharmacyRepository.findAll();

                return pharmacies.stream().map(pharmacy -> new PharmacyResponseDto(
                                pharmacy.getId(),
                                pharmacy.getName(),
                                pharmacy.getHospital().getId(),
                                pharmacy.getHospital().getName(),
                                pharmacy.getLicenceNumber(),
                                pharmacy.getPhoneNumber(),
                                pharmacy.getEmail(),
                                pharmacy.getAddress(),
                                pharmacy.getActive(),
                                pharmacy.getOperatingHours(),
                                pharmacy.getAdditionalDetails())).toList();
        }

        @Auditable(action = "PHARMACY_DETAILS_UPDATED", entityType = "PHARMACY", entityId = "#pharmacyId")
        public PharmacyResponseDto updatePharmacy(UUID pharmacyId, UpdatePharmacyDto request) {

                Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                Hospital hospital = hospitalRepository.findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such hospital exists."));

                pharmacy.setName(request.getName());
                pharmacy.setHospital(hospital);
                pharmacy.setPhoneNumber(request.getPhoneNumber());
                pharmacy.setAddress(request.getAddress());
                pharmacy.setEmail(request.getEmail());
                pharmacy.setOperatingHours(request.getOperatingHours());

                Pharmacy saved = pharmacyRepository.save(pharmacy);

                return new PharmacyResponseDto(
                                saved.getId(),
                                saved.getName(),
                                saved.getHospital().getId(),
                                saved.getHospital().getName(),
                                saved.getLicenceNumber(),
                                saved.getPhoneNumber(),
                                saved.getEmail(),
                                saved.getAddress(),
                                saved.getActive(),
                                saved.getOperatingHours(),
                                saved.getAdditionalDetails());
        }

        @Transactional
        @Auditable(action = "PHARMACY_DEACTIVATED", entityType = "PHARMACY", entityId = "#pharmacyId")
        public String deactivatePharmacy(UUID pharmacyId) {
                Pharmacy pharmacy = pharmacyRepository.findByIdAndActiveTrue(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                pharmacy.setActive(false);
                pharmacyRepository.save(pharmacy);

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByPharmaciesContaining(pharmacy);

                for (HospitalUsersIdentity user : users) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        user.getUser().getId(),
                                        "PHARMACY_DEACTIVATED",
                                        "Pharmacy: " + pharmacy.getName() + " is deactivated.");
                        notificationService.createNotification(notifcation);
                }
                return "Pharmacy deactivated successfully";
        }

        @Transactional
        @Auditable(action = "PHARMACY_ACTIVATED", entityType = "PHARMACY", entityId = "#pharmacyId")
        public String activatePharmacy(UUID pharmacyId) {
                Pharmacy pharmacy = pharmacyRepository.findById(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                pharmacy.setActive(true);
                pharmacyRepository.save(pharmacy);

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByPharmaciesContaining(pharmacy);

                for (HospitalUsersIdentity user : users) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        user.getUser().getId(),
                                        "PHARMACY_ACTIVATED",
                                        "Pharmacy: " + pharmacy.getName() + " is activated.");
                        notificationService.createNotification(notifcation);
                }
                return "Pharmacy activated successfully";
        }

        public List<PharmacyStaffDto> getPharmacyStaffDetails(UUID pharmacyId) {
                Pharmacy pharmacy = pharmacyRepository.findById(pharmacyId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such pharmacy exists."));

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByPharmaciesContaining(pharmacy);
                LocalDate today = LocalDate.now();

                return users.stream()
                                .map(user -> {
                                        var profile = userService.viewProfile(user.getUser().getId());
                                        Integer age = (profile.getDateOfBirth() != null)
                                                        ? Period.between(profile.getDateOfBirth(), today).getYears()
                                                        : null;

                                        String fullName = profile.getFirstName() + " " + profile.getLastName();

                                        Map<String, Object> metadata = profile.getMetadata();
                                        String qualification = (metadata != null
                                                        && metadata.containsKey("Qualifications"))
                                                                        ? String.valueOf(metadata.get("Qualifications"))
                                                                        : "N/A";

                                        Integer experience = (metadata != null
                                                        && metadata.containsKey("Years Of Experience"))
                                                                        ? Integer.valueOf(String.valueOf(metadata
                                                                                        .get("Years Of Experience")))
                                                                        : 0;

                                        return new PharmacyStaffDto(
                                                        user.getId(),
                                                        fullName,
                                                        age,
                                                        user.getRole().getName(),
                                                        user.getUser().getEmail(),
                                                        profile.getPhone(),
                                                        qualification,
                                                        experience);
                                })
                                .toList();
        }

        public List<PharmacyResponseDto> getMyPharmacies(UUID userId) {

                Users user = userRepository.findById(userId)
                                .orElseThrow(() -> new ResourceNotFoundException("User doesn't not exist."));

                List<HospitalUsersIdentity> identities = hospitalJoinRepository.findByUser(user);

                List<PharmacyResponseDto> list = new ArrayList<>();

                for (HospitalUsersIdentity i : identities) {

                        list.addAll(i.getPharmacies().stream().map(pharmacy -> new PharmacyResponseDto(
                                        pharmacy.getId(),
                                        pharmacy.getName(),
                                        pharmacy.getHospital().getId(),
                                        pharmacy.getHospital().getName(),
                                        pharmacy.getLicenceNumber(),
                                        pharmacy.getPhoneNumber(),
                                        pharmacy.getEmail(),
                                        pharmacy.getAddress(),
                                        pharmacy.getActive(),
                                        pharmacy.getOperatingHours(),
                                        pharmacy.getAdditionalDetails())).toList());
                }

                return list;
        }

}