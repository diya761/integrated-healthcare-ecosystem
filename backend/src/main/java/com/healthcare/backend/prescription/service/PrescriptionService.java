package com.healthcare.backend.prescription.service;

import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.medicine.entity.Medicine;

import com.healthcare.backend.medicine.repository.MedicineRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.prescription.repository.PrescriptionItemRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.prescription.dto.CreatePrescriptionDto;
import com.healthcare.backend.prescription.dto.CreatePrescriptionItemDto;
import com.healthcare.backend.prescription.dto.EditPrescriptionItemDto;
import com.healthcare.backend.prescription.dto.PrescriptionItemResponseDto;
import com.healthcare.backend.prescription.dto.PrescriptionResponseDto;
import com.healthcare.backend.prescription.entity.Prescription;
import com.healthcare.backend.prescription.entity.PrescriptionItem;
import com.healthcare.backend.prescription.repository.PrescriptionRepository;

@Service
public class PrescriptionService {

        private final NotificationService notificationService;
        private final PrescriptionItemRepository prescriptionItemRepository;
        private final MedicineRepository medicineRepository;
        private final AppointmentRepository appointmentRepository;
        private PrescriptionRepository prescriptionRepository;

        public PrescriptionService(PrescriptionRepository prescriptionRepository,
                        AppointmentRepository appointmentRepository, MedicineRepository medicineRepository,
                        PrescriptionItemRepository prescriptionItemRepository,
                        NotificationService notificationService) {
                this.prescriptionRepository = prescriptionRepository;
                this.appointmentRepository = appointmentRepository;
                this.medicineRepository = medicineRepository;
                this.prescriptionItemRepository = prescriptionItemRepository;
                this.notificationService = notificationService;
        }

        @Auditable (
                action = "PRESCRIPTION_ADDED",
                entityType = "APPOINTMENT",
                entityId = "#request.appointmentId"
        )
        public PrescriptionResponseDto addPrescription(CreatePrescriptionDto request) {

                Appointment appointment = appointmentRepository.findByIdAndInProgress(request.getAppointmentId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such appointment exists"));

                Prescription prescription = new Prescription();
                prescription.setAppointment(appointment);

                List<PrescriptionItem> items = new ArrayList<>();

                for (CreatePrescriptionItemDto dto : request.getItems()) {

                        Medicine medicine = medicineRepository.findById(dto.getMedicineId())
                                        .orElseThrow(() -> new ResourceNotFoundException("No such medicine exists."));

                        PrescriptionItem item = new PrescriptionItem();
                        item.setPrescription(prescription);
                        item.setMedicine(medicine);
                        item.setConsumptionDosage(dto.getConsumptionDosage());
                        item.setFrequency(dto.getFrequency());
                        item.setConsumptionDuration(dto.getConsumptionDuration());
                        item.setAdditionalDetails(dto.getAdditionalDetails());

                        items.add(prescriptionItemRepository.save(item));
                }

                prescription.setItems(items);

                Prescription saved = prescriptionRepository.save(prescription);

                appointment.setPrescription(prescription);
                appointmentRepository.save(appointment);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                saved.getAppointment().getPatient().getId(),
                                "PRESCRIPTION_ADDED",
                                "Your prescription is ready for your latest appointment.");

                notificationService.createNotification(notifcation);

                return new PrescriptionResponseDto(
                                saved.getId(),
                                saved.getAppointment().getDoctor().getUser().getEmail(),
                                saved.getAppointment().getPatient().getUser().getEmail(),
                                saved.getAppointment().getAppointmentDate(),
                                saved.getAppointment().getId(),
                                saved.getItems().stream().map(item -> new PrescriptionItemResponseDto(
                                                saved.getId(),
                                                item.getMedicine().getGenericName(),
                                                item.getConsumptionDosage(),
                                                item.getFrequency(),
                                                item.getConsumptionDuration(),
                                                item.getAdditionalDetails())).toList());
        }

        @Auditable (
                action = "PRESCRIPTION_ITEM_ADDED",
                entityType = "PRESCRIPTION",
                entityId = "#request.prescriptionId"
        )
        public PrescriptionItemResponseDto addPrescriptionItem(CreatePrescriptionItemDto request) {

                Prescription prescription = prescriptionRepository.findById(request.getPrescriptionId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription exists"));

                Medicine medicine = medicineRepository.findById(request.getMedicineId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such medicine exists."));

                PrescriptionItem item = new PrescriptionItem();
                item.setPrescription(prescription);
                item.setMedicine(medicine);
                item.setConsumptionDosage(request.getConsumptionDosage());
                item.setFrequency(request.getFrequency());
                item.setConsumptionDuration(request.getConsumptionDuration());
                item.setAdditionalDetails(request.getAdditionalDetails());

                PrescriptionItem saved = prescriptionItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                saved.getPrescription().getAppointment().getPatient().getId(),
                                "PRESCRIPTION_ITEM_ADDED",
                                "New prescription item has been added to your prescription.");

                notificationService.createNotification(notifcation);

                return new PrescriptionItemResponseDto(
                                prescription.getId(),
                                saved.getMedicine().getGenericName(),
                                saved.getConsumptionDosage(),
                                saved.getFrequency(),
                                saved.getConsumptionDuration(),
                                saved.getAdditionalDetails());

        }

        @Auditable (
                action = "PRESCRIPTION_ITEM_EDITED",
                entityType = "PRESCRIPTION_ITEM",
                entityId = "#itemId"
        )
        public PrescriptionItemResponseDto editPrescriptionItem(UUID itemId, EditPrescriptionItemDto request) {

                Medicine medicine = medicineRepository.findById(request.getMedicineId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such medicine exists."));

                PrescriptionItem item = prescriptionItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription item exists"));

                item.setMedicine(medicine);
                item.setConsumptionDosage(request.getConsumptionDosage());
                item.setFrequency(request.getFrequency());
                item.setConsumptionDuration(request.getConsumptionDuration());
                item.setAdditionalDetails(request.getAdditionalDetails());

                PrescriptionItem saved = prescriptionItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                saved.getPrescription().getAppointment().getPatient().getId(),
                                "PRESCRIPTION_ITEM_EDITED",
                                "A prescription item has been edited from your prescription.");

                notificationService.createNotification(notifcation);

                return new PrescriptionItemResponseDto(
                                saved.getId(),
                                saved.getMedicine().getGenericName(),
                                saved.getConsumptionDosage(),
                                saved.getFrequency(),
                                saved.getConsumptionDuration(),
                                saved.getAdditionalDetails());
        }

        @Auditable (
                action = "PRESCRIPTION_ITEM_REMOVED",
                entityType = "PRESCRIPTION_ITEM",
                entityId = "#itemId"
        )
        @Transactional
        public String removePrescriptionItem(UUID itemId) {

                PrescriptionItem item = prescriptionItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription item exists"));

                Prescription prescription = prescriptionRepository.findById(item.getPrescription().getId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescrition exists"));

                prescription.getItems().remove(item);

                prescriptionRepository.save(prescription);

                prescriptionItemRepository.delete(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                prescription.getAppointment().getPatient().getId(),
                                "PRESCRIPTION_ITEM_REMOVED",
                                "A prescription item has been removed from your prescription.");

                notificationService.createNotification(notifcation);

                return "Prescription Item removed successfully.";
        }

        public PrescriptionResponseDto viewPrescription(UUID prescriptionId) {

                Prescription prescription = prescriptionRepository.findById(prescriptionId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription exists"));

                return new PrescriptionResponseDto(
                                prescription.getId(),
                                prescription.getAppointment().getDoctor().getUser().getEmail(),
                                prescription.getAppointment().getPatient().getUser().getEmail(),
                                prescription.getAppointment().getAppointmentDate(),
                                prescription.getAppointment().getId(),
                                prescription.getItems().stream().map(item -> new PrescriptionItemResponseDto(
                                                prescription.getId(),
                                                item.getMedicine().getGenericName(),
                                                item.getConsumptionDosage(),
                                                item.getFrequency(),
                                                item.getConsumptionDuration(),
                                                item.getAdditionalDetails())).toList());
        }

        public PrescriptionItemResponseDto viewPrescriptionItem(UUID itemId) {

                PrescriptionItem item = prescriptionItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription item exists"));

                return new PrescriptionItemResponseDto(
                                item.getId(),
                                item.getMedicine().getGenericName(),
                                item.getConsumptionDosage(),
                                item.getFrequency(),
                                item.getConsumptionDuration(),
                                item.getAdditionalDetails());
        }
}
