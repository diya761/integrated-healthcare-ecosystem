package com.healthcare.backend.laboratory.service;

import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.laboratory.dto.CreateLabRequestDto;
import com.healthcare.backend.laboratory.dto.CreateLabTestDto;
import com.healthcare.backend.laboratory.dto.EditLabTestDto;
import com.healthcare.backend.laboratory.dto.LabResponseDto;
import com.healthcare.backend.laboratory.dto.LabTestResponseDto;
import com.healthcare.backend.laboratory.entity.LabTest;
import com.healthcare.backend.laboratory.entity.Laboratory;
import com.healthcare.backend.laboratory.repository.LabTestRepository;
import com.healthcare.backend.laboratory.repository.LaboratoryRepository;
import com.healthcare.backend.notification.dto.CreateNotifcationDto;

import com.healthcare.backend.notification.service.NotificationService;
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
        private final NotificationService notificationService;
        private final HospitalJoinRepository hospitalJoinRepository;
        private final HospitalRepository hospitalRepository;
        private final LaboratoryRepository laboratoryRepository;
        private final LabTestRepository labTestRepository;

        public LaboratoryService(
                        LaboratoryRepository laboratoryRepository,
                        HospitalRepository hospitalRepository,
                        LabTestRepository labTestRepository, HospitalJoinRepository hospitalJoinRepository,
                        NotificationService notificationService) {
                this.laboratoryRepository = laboratoryRepository;
                this.hospitalRepository = hospitalRepository;
                this.labTestRepository = labTestRepository;
                this.hospitalJoinRepository = hospitalJoinRepository;
                this.notificationService = notificationService;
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
                                laboratory.getHospital().getName());
        }

        public List<LabResponseDto> viewLaboratories() {

                List<Laboratory> laboratories = laboratoryRepository.findByActive(true);

                return laboratories.stream()
                                .map(lab -> new LabResponseDto(
                                                lab.getId(),
                                                lab.getName(),
                                                lab.getHospital().getName()))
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
                        CreateNotifcationDto notifcation = new CreateNotifcationDto(
                                        user.getUser().getId(),
                                        "LABORATORY_DEACTIVATED",
                                        "Laboratory: " + laboratory.getName() + " is deactivated.");
                        notificationService.createNotification(notifcation);
                }
        }

        @Auditable(action = "LAB_TEST_ADDED", entityType = "LABORATORY", entityId = "#request.labId")
        public String addLabTest(CreateLabTestDto request) {

                Laboratory lab = laboratoryRepository.findById(request.getLabId()).orElseThrow(
                                () -> new ResourceNotFoundException("No such laboraory exists."));
                List<HospitalUsersIdentity> users = hospitalJoinRepository.findByLabsContaining(lab);

                System.out.println("Here 1......................");

                LabTest test = new LabTest();
                test.setLab(lab);
                test.setName(request.getName());
                test.setDescription(request.getDescription());
                test.setPrice(request.getPrice());

                LabTest saved = labTestRepository.save(test);
                lab.getTests().add(saved);
                System.out.println("Here 2......................");

                for (HospitalUsersIdentity user : users) {
                        CreateNotifcationDto notifcation = new CreateNotifcationDto(
                                        user.getUser().getId(),
                                        "LAB_TEST_ADDED",
                                        "New lab test: " + test.getName() + " added to laboratory: " + lab.getName());
                        notificationService.createNotification(notifcation);
                }
                System.out.println("Here 3......................");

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
                        CreateNotifcationDto notifcation = new CreateNotifcationDto(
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

                List<Laboratory> labs = laboratoryRepository.findByHospitalAndActiveTrue(hospital);

                return labs.stream()
                                .map(lab -> new LabResponseDto(
                                                lab.getId(),
                                                lab.getName(),
                                                lab.getHospital().getName()))
                                .toList();
        }

        public List<LabTestResponseDto> viewLabTests(UUID labId) {
                Laboratory laboratory = laboratoryRepository.findByIdAndActiveTrue(labId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active laboratory exists."));

                return laboratory.getTests().stream().map(test -> new LabTestResponseDto(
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

}
