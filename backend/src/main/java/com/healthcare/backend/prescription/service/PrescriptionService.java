package com.healthcare.backend.prescription.service;

import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.medicine.dto.MedicineOption;
import com.healthcare.backend.medicine.entity.Medicine;

import com.healthcare.backend.medicine.repository.MedicineRepository;
import com.healthcare.backend.medicine.service.MedicineService;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.pharmacy.entity.Pharmacy;
import com.healthcare.backend.pharmacy.repository.PharmacyRepository;
import com.healthcare.backend.prescription.repository.PrescriptionItemRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.prescription.dto.CreatePrescriptionItemDto;
import com.healthcare.backend.prescription.dto.EditPrescriptionItemDto;
import com.healthcare.backend.prescription.dto.PharmacyMedicineDetails;
import com.healthcare.backend.prescription.dto.PrescriptionItemResponseDto;
import com.healthcare.backend.prescription.dto.PrescriptionResponseDto;
import com.healthcare.backend.prescription.entity.Prescription;
import com.healthcare.backend.prescription.entity.PrescriptionItem;
import com.healthcare.backend.prescription.repository.PrescriptionRepository;

@Service
public class PrescriptionService {

        private final MedicineService medicineService;
        private final PharmacyRepository pharmacyRepository;
        private final NotificationService notificationService;
        private final PrescriptionItemRepository prescriptionItemRepository;
        private final MedicineRepository medicineRepository;
        private final AppointmentRepository appointmentRepository;
        private PrescriptionRepository prescriptionRepository;

        public PrescriptionService(PrescriptionRepository prescriptionRepository,
                        AppointmentRepository appointmentRepository, MedicineRepository medicineRepository,
                        PrescriptionItemRepository prescriptionItemRepository,
                        NotificationService notificationService, PharmacyRepository pharmacyRepository,
                        MedicineService medicineService) {
                this.prescriptionRepository = prescriptionRepository;
                this.appointmentRepository = appointmentRepository;
                this.medicineRepository = medicineRepository;
                this.prescriptionItemRepository = prescriptionItemRepository;
                this.notificationService = notificationService;
                this.pharmacyRepository = pharmacyRepository;
                this.medicineService = medicineService;
        }

        @Auditable(action = "PRESCRIPTION_ADDED", entityType = "APPOINTMENT", entityId = "#appointmentId")
        public PrescriptionResponseDto addPrescription(UUID appointmentId) {

                Appointment appointment = appointmentRepository.findByIdAndInProgress(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such appointment exists"));

                Prescription prescription = new Prescription();
                prescription.setAppointment(appointment);

                Prescription saved = prescriptionRepository.save(prescription);

                appointment.setPrescription(prescription);
                appointmentRepository.save(appointment);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                saved.getAppointment().getPatient().getUser().getId(),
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
                                                item.getPrescription().getId(),
                                                item.getId(),
                                                item.getMedicine().getId(),
                                                item.getMedicine().getGenericName(),
                                                item.getConsumptionDosage() + " " + item.getMedicine().getDosageForm(),
                                                item.getFrequency() + " times per day",
                                                item.getConsumptionDuration() + " " + item.getDurationUnit(),
                                                item.getConsumptionDuration() * getDays(item.getDurationUnit())
                                                                * item.getFrequency() * item.getConsumptionDosage(),
                                                item.getAdditionalDetails())).toList());
        }

        @Auditable(action = "PRESCRIPTION_ITEM_ADDED", entityType = "PRESCRIPTION", entityId = "#request.prescriptionId")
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
                item.setDurationUnit(request.getDurationUnit());

                PrescriptionItem saved = prescriptionItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                saved.getPrescription().getAppointment().getPatient().getUser().getId(),
                                "PRESCRIPTION_ITEM_ADDED",
                                "New prescription item has been added to your prescription.");

                notificationService.createNotification(notifcation);

                return new PrescriptionItemResponseDto(
                                item.getPrescription().getId(),
                                saved.getId(),
                                item.getMedicine().getId(),
                                saved.getMedicine().getGenericName(),
                                saved.getConsumptionDosage() + " " + medicine.getDosageForm(),
                                saved.getFrequency() + " times per day",
                                saved.getConsumptionDuration() + " " + saved.getDurationUnit(),
                                saved.getConsumptionDuration() * getDays(saved.getDurationUnit()) * saved.getFrequency()
                                                * saved.getConsumptionDosage(),
                                saved.getAdditionalDetails());

        }

        @Auditable(action = "PRESCRIPTION_ITEM_EDITED", entityType = "PRESCRIPTION_ITEM", entityId = "#itemId")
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
                item.setDurationUnit(request.getDurationUnit());

                PrescriptionItem saved = prescriptionItemRepository.save(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                saved.getPrescription().getAppointment().getPatient().getUser().getId(),
                                "PRESCRIPTION_ITEM_EDITED",
                                "A prescription item has been edited from your prescription.");

                notificationService.createNotification(notifcation);

                return new PrescriptionItemResponseDto(
                                saved.getPrescription().getId(),
                                saved.getId(),
                                item.getMedicine().getId(),
                                saved.getMedicine().getGenericName(),
                                saved.getConsumptionDosage() + " " + medicine.getDosageForm(),
                                saved.getFrequency() + " times per day",
                                saved.getConsumptionDuration() + " " + saved.getDurationUnit(),
                                saved.getConsumptionDuration() * getDays(saved.getDurationUnit()) * saved.getFrequency()
                                                * saved.getConsumptionDosage(),
                                saved.getAdditionalDetails());
        }

        @Auditable(action = "PRESCRIPTION_ITEM_REMOVED", entityType = "PRESCRIPTION_ITEM", entityId = "#itemId")
        @Transactional
        public String removePrescriptionItem(UUID itemId) {

                PrescriptionItem item = prescriptionItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription item exists"));

                Prescription prescription = prescriptionRepository.findById(item.getPrescription().getId())
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription exists"));

                prescription.getItems().remove(item);

                prescriptionRepository.save(prescription);

                prescriptionItemRepository.delete(item);

                CreateNotificationDto notifcation = new CreateNotificationDto(
                                prescription.getAppointment().getPatient().getUser().getId(),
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
                                                item.getPrescription().getId(),
                                                item.getId(),
                                                item.getMedicine().getId(),
                                                item.getMedicine().getGenericName(),
                                                item.getConsumptionDosage() + " " + item.getMedicine().getDosageForm(),
                                                item.getFrequency() + " times per day",
                                                item.getConsumptionDuration() + " " + item.getDurationUnit(),
                                                item.getConsumptionDuration() * getDays(item.getDurationUnit())
                                                                * item.getFrequency() * item.getConsumptionDosage(),
                                                item.getAdditionalDetails())).toList());
        }

        public PrescriptionItemResponseDto viewPrescriptionItem(UUID itemId) {

                PrescriptionItem item = prescriptionItemRepository.findById(itemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such prescription item exists"));

                return new PrescriptionItemResponseDto(
                                item.getPrescription().getId(),
                                item.getId(),
                                item.getMedicine().getId(),
                                item.getMedicine().getGenericName(),
                                item.getConsumptionDosage() + " " + item.getMedicine().getDosageForm(),
                                item.getFrequency() + " times per day",
                                item.getConsumptionDuration() + " " + item.getDurationUnit(),
                                item.getConsumptionDuration() * getDays(item.getDurationUnit())
                                                * item.getFrequency() * item.getConsumptionDosage(),
                                item.getAdditionalDetails());
        }

        public List<PharmacyMedicineDetails> getComparisonOptions(UUID prescriptionItemId, UUID medicineId) {

                List<Pharmacy> pharmacies = pharmacyRepository.findByActiveTrue();

                Medicine medicine = medicineRepository.findById(medicineId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such medicine exists."));

                List<PharmacyMedicineDetails> list = new ArrayList<>();

                for (Pharmacy pharmacy : pharmacies) {
                        MedicineOption details = medicineService.isMedicineInStock(medicineId, pharmacy.getId());
                        if (details == null) {
                                continue;
                        }
                        PharmacyMedicineDetails dto = new PharmacyMedicineDetails(
                                        prescriptionItemId,
                                        details.getInventoryItemId(),
                                        details.getStockStatus(),
                                        details.getUnitPrice(),
                                        pharmacy.getId(),
                                        pharmacy.getName(),
                                        medicine.getGenericName() + " " + medicine.getStrength() + " "
                                                        + medicine.getDosageForm() + " (" + medicine.getBrandName()
                                                        + ")",
                                        pharmacy.getHospital().getId(),
                                        pharmacy.getHospital().getName(),
                                        pharmacy.getLicenceNumber(),
                                        pharmacy.getPhoneNumber(),
                                        pharmacy.getEmail(),
                                        pharmacy.getAddress(),
                                        pharmacy.getActive(),
                                        pharmacy.getOperatingHours(),
                                        pharmacy.getAdditionalDetails());
                        list.add(dto);
                }
                return list;

        }

        public Integer getDays(String duration) {
                switch (duration) {
                        case "days":
                                return 1;
                        case "weeks":
                                return 7;
                        case "months":
                                return 30;
                        case "years":
                                return 365;
                        default:
                                return 1;
                }
        }

}
