package com.healthcare.backend.laboratory.service;

import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.laboratory.dto.CreateLabRequestDto;
import com.healthcare.backend.laboratory.dto.CreateLabTestDto;
import com.healthcare.backend.laboratory.dto.EditLabTestDto;
import com.healthcare.backend.laboratory.dto.LabResponseDto;
import com.healthcare.backend.laboratory.dto.LabStaffDto;
import com.healthcare.backend.laboratory.dto.LabTestRequestDetailsDto;
import com.healthcare.backend.laboratory.dto.LabTestResponseDto;
import com.healthcare.backend.laboratory.dto.UpdateLabDto;
import com.healthcare.backend.laboratory.entity.LabTest;
import com.healthcare.backend.laboratory.entity.LabTestRequest;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LabTestRepository;
import com.healthcare.backend.laboratory.repository.LabTestRequestRepository;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;

import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.user.service.UserService;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.DuplicateResourceException;
import com.healthcare.backend.common.exception.RequiredIdentifierMissingException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalRepository;

@Service
public class LaboratoryService {
        private final LabTestRequestRepository labTestRequestRepository;
        private final UserService userService;
        private final NotificationService notificationService;
        private final HospitalJoinRepository hospitalJoinRepository;
        private final HospitalRepository hospitalRepository;
        private final LaboratoryRepository laboratoryRepository;
        private final LabTestRepository labTestRepository;

        public LaboratoryService(
                        LaboratoryRepository laboratoryRepository,
                        HospitalRepository hospitalRepository,
                        LabTestRepository labTestRepository, HospitalJoinRepository hospitalJoinRepository,
                        NotificationService notificationService, UserService userService,
                        LabTestRequestRepository labTestRequestRepository) {
                this.laboratoryRepository = laboratoryRepository;
                this.hospitalRepository = hospitalRepository;
                this.labTestRepository = labTestRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.notificationService = notificationService;
                this.userService = userService;
                this.labTestRequestRepository = labTestRequestRepository;
        }

        @Auditable(action = "LABORATORY_CREATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public String createLaboratory(CreateLabRequestDto request) {

                if (request.getName() == null || request.getHospitalId() == null) {
                        throw new RequiredIdentifierMissingException("laboratory name or Hospital Id can't be null.");
                }

                Laboratory laboratory = new Laboratory();
                laboratory.setName(request.getName());
                laboratory.setHospital(hospitalRepository
                                .findById(request.getHospitalId())
                                .orElseThrow(
                                                () -> new ResourceNotFoundException("No hospital exists with id: "
                                                                + request.getHospitalId())));

                Laboratory saved = laboratoryRepository.save(laboratory);

                return "laboratory created with id: " + saved.getId();

        }

        public LabResponseDto findLaboratory(String name) {

                Laboratory laboratory = laboratoryRepository.findByNameAndActiveTrue(name)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active laboratory exists."));

                return new LabResponseDto(
                                laboratory.getId(),
                                laboratory.getName(),
                                laboratory.getHospital().getName(),
                                laboratory.getActive());
        }

        public List<LabResponseDto> viewLaboratories() {

                List<Laboratory> laboratories = laboratoryRepository.findByActive(true);

                return laboratories.stream()
                                .map(lab -> new LabResponseDto(
                                                lab.getId(),
                                                lab.getName(),
                                                lab.getHospital().getName(),
                                                lab.getActive()))
                                .toList();
        }

        @Auditable(action = "LABORATORY_DEACTIVATED", entityType = "LABORATORY", entityId = "#labId")
        public void deactivateLaboratory(UUID labId) {

                Laboratory laboratory = laboratoryRepository.findByIdAndActiveTrue(labId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active laboratory exists."));

                laboratory.setActive(false);
                laboratoryRepository.save(laboratory);

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByLabsContaining(laboratory);

                for (HospitalUsersIdentity user : users) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        user.getUser().getId(),
                                        "LABORATORY_DEACTIVATED",
                                        "Laboratory: " + laboratory.getName() + " is deactivated.");
                        notificationService.createNotification(notifcation);
                }
        }

        @Auditable(action = "LABORATORY_ACTIVATED", entityType = "LABORATORY", entityId = "#labId")
        public void activateLaboratory(UUID labId) {

                Laboratory laboratory = laboratoryRepository.findById(labId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active laboratory exists."));

                laboratory.setActive(true);
                laboratoryRepository.save(laboratory);

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByLabsContaining(laboratory);

                for (HospitalUsersIdentity user : users) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        user.getUser().getId(),
                                        "LABORATORY_ACTIVATED",
                                        "Laboratory: " + laboratory.getName() + " is deactivated.");
                        notificationService.createNotification(notifcation);
                }
        }

        @Auditable(action = "LAB_TEST_ADDED", entityType = "LABORATORY", entityId = "#request.labId")
        public String addLabTest(CreateLabTestDto request) {

                Laboratory lab = laboratoryRepository.findById(request.getLabId()).orElseThrow(
                                () -> new ResourceNotFoundException("No such laboraory exists."));

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByLabsContaining(lab);

                LabTest test = new LabTest();
                test.setLab(lab);
                test.setName(request.getName());
                test.setDescription(request.getDescription());
                test.setPrice(request.getPrice());

                LabTest saved = labTestRepository.save(test);
                lab.getTests().add(saved);

                for (HospitalUsersIdentity user : users) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        user.getUser().getId(),
                                        "LAB_TEST_ADDED",
                                        "New lab test: " + test.getName() + " added to laboratory: " + lab.getName());
                        notificationService.createNotification(notifcation);
                }

                return "Lab test: " + saved.getName() + " added successfully to Lab: " + lab.getName();
        }

        @Auditable(action = "LAB_TEST_REMOVED", entityType = "LAB_TEST", entityId = "#labTestId")
        public String removeLabTest(UUID labTestId) {

                LabTest test = labTestRepository.findById(labTestId).orElseThrow(
                                () -> new ResourceNotFoundException("No such lab test exists."));

                Laboratory lab = test.getLab();

                lab.getTests().remove(test);
                laboratoryRepository.save(lab);

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByLabsContaining(lab);

                for (HospitalUsersIdentity user : users) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        user.getUser().getId(),
                                        "LAB_TEST_REMOVED",
                                        "Lab test: " + test.getName() + " removed from laboratory: " + lab.getName());
                        notificationService.createNotification(notifcation);
                }

                labTestRepository.delete(test);

                return "Lab Test removed successfuly";
        }

        public List<LabResponseDto> viewHospitalLabs(UUID hospitalId) {

                Hospital hospital = hospitalRepository.findById(hospitalId).orElseThrow(
                                () -> new ResourceNotFoundException("Hospital not found"));

                List<Laboratory> labs = laboratoryRepository.findByHospital(hospital);

                return labs.stream()
                                .map(lab -> new LabResponseDto(
                                                lab.getId(),
                                                lab.getName(),
                                                lab.getHospital().getName(),
                                                lab.getActive()))
                                .toList();
        }

        public List<LabTestResponseDto> viewLabTests(UUID labId) {
                Laboratory laboratory = laboratoryRepository.findByIdAndActiveTrue(labId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active laboratory exists."));

                return laboratory.getTests().stream().map(test -> new LabTestResponseDto(
                                test.getLab().getId(),
                                test.getId(),
                                test.getName(),
                                test.getDescription(),
                                test.getPrice())).toList();
        }

        public String updateLabTest(EditLabTestDto data) {

                LabTest test = labTestRepository.findById(data.getLabTestId()).orElseThrow(
                                () -> new ResourceNotFoundException("No such lab test exists."));

                List<LabTest> existing = labTestRepository.findByNameAndLab(data.getName(), test.getLab());

                if (!existing.isEmpty()) {
                        for (LabTest t : existing) {
                                if (!t.getId().equals(test.getId())) {
                                        throw new DuplicateResourceException("Lab test already exists with this name.");
                                }
                        }
                }

                test.setName(data.getName());
                test.setDescription(data.getDescription());
                test.setPrice(data.getPrice());

                labTestRepository.save(test);

                return "Lab Test updated: " + test.getId();

        }

        public List<LabStaffDto> getLabStaffDetails(UUID labId) {
                Laboratory lab = laboratoryRepository.findById(labId).orElseThrow(
                                () -> new ResourceNotFoundException("No such laboratory exists."));

                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByLabsContaining(lab);

                return users.stream().map(user -> {
                        var profile = userService.viewProfile(user.getUser().getId());

                        Integer age = Period.between(profile.getDateOfBirth(), LocalDate.now()).getYears();

                        String fullName = profile.getFirstName() + " " + profile.getLastName();

                        return new LabStaffDto(
                                        user.getId(),
                                        fullName,
                                        age,
                                        user.getRole().getName(),
                                        user.getUser().getEmail(),
                                        profile.getPhone());
                }).toList();

        }

        public void editLaboratory(UpdateLabDto request) {
                Laboratory lab = laboratoryRepository.findById(request.getLabId()).orElseThrow(
                                () -> new ResourceNotFoundException("No such laboratory exists."));

                lab.setName(request.getName());
                laboratoryRepository.save(lab);
        }

        public List<LabTestResponseDto> getTests() {

                List<Laboratory> laboratories = laboratoryRepository.findByActive(true);

                List<LabTest> tests = new ArrayList<>();

                for (Laboratory lb : laboratories) {
                        tests.addAll(lb.getTests());
                }

                return tests.stream().map(test -> new LabTestResponseDto(
                                test.getLab().getId(),
                                test.getId(),
                                test.getName(),
                                test.getDescription(),
                                test.getPrice())).toList();
        }

        public List<LabTestRequestDetailsDto> getTestRequests(List<UUID> labIds) {

                List<LabTestRequest> requests = new ArrayList<>();

                for (UUID labId : labIds) {
                        Laboratory lab = laboratoryRepository.findById(labId).orElse(null);
                        if (lab == null) {
                                throw new ResourceNotFoundException("Lab not found");
                        }
                        List<LabTestRequest> list = labTestRequestRepository.findByLab(lab);
                        requests.addAll(list);
                }

                return requests.stream().map(request ->
                        new LabTestRequestDetailsDto(
                                request.getId(),
                                request.getLabOrder().getId(),
                                request.getLab().getId(),
                                request.getTest().getId(),
                                request.getTest().getName(),
                                request.getTest().getDescription(),
                                request.getTest().getPrice(),
                                request.getConductedBy().getUser().getEmail(),
                                request.getRequestedStaffEmail(),
                                request.getResultReportUrl(),
                                request.getCreatedAt(),
                                request.getUpdatedAt()
                        )
                ).toList();

        }
}
