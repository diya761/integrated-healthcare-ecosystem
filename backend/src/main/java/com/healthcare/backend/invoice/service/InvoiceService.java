package com.healthcare.backend.invoice.service;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.enums.HospitalStatus;
import com.healthcare.backend.hospital.repository.HospitalRepository;
import com.healthcare.backend.notification.service.NotificationService;
import com.healthcare.backend.user.repository.UserRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.invoice.dto.CreateInvoiceDto;
import com.healthcare.backend.invoice.dto.CreateInvoiceItemDto;
import com.healthcare.backend.invoice.dto.InvoiceItemResponseDto;
import com.healthcare.backend.invoice.dto.InvoiceResponseDto;
import com.healthcare.backend.invoice.entity.Invoice;
import com.healthcare.backend.invoice.entity.InvoiceItem;
import com.healthcare.backend.invoice.enums.InvoiceItemStatus;
import com.healthcare.backend.invoice.enums.InvoiceStatus;
import com.healthcare.backend.invoice.repository.InvoiceItemRepository;
import com.healthcare.backend.invoice.repository.InvoiceRepository;
import com.healthcare.backend.notification.dto.CreateNotificationDto;
import com.healthcare.backend.user.entity.Users;

@Service
public class InvoiceService {

        private final NotificationService notificationService;
        private final AppointmentRepository appointmentRepository;
        private final HospitalRepository hospitalRepository;
        private final UserRepository userRepository;
        private InvoiceRepository invoiceRepository;
        private InvoiceItemRepository invoiceItemRepository;

        public InvoiceService(
                        InvoiceRepository invoiceRepository,
                        InvoiceItemRepository invoiceItemRepository, UserRepository userRepository,
                        HospitalRepository hospitalRepository, AppointmentRepository appointmentRepository,
                        NotificationService notificationService) {
                this.invoiceRepository = invoiceRepository;
                this.invoiceItemRepository = invoiceItemRepository;
                this.userRepository = userRepository;
                this.hospitalRepository = hospitalRepository;
                this.appointmentRepository = appointmentRepository;
                this.notificationService = notificationService;
        }

        public List<InvoiceResponseDto> viewPatientInvoices(UUID patientId) {

                Users user = userRepository.findByIdAndEnabledTrue(patientId)
                                .orElseThrow(() -> new ResourceNotFoundException("No user exists with this id"));

                List<Invoice> invoices = invoiceRepository.findByPatient(user);

                return invoices.stream().map(invoice -> new InvoiceResponseDto(
                                invoice.getId(),
                                (invoice.getHospital() != null ? invoice.getHospital().getName() : null),
                                (invoice.getPatient() != null ? invoice.getPatient().getEmail() : null),
                                (invoice.getAppointment() != null ? invoice.getAppointment().getId() : null),
                                invoice.getItems().stream().map(item -> new InvoiceItemResponseDto(
                                                item.getInvoice().getId(),
                                                item.getInvoiceType(),
                                                item.getInvoiceDetails(),
                                                item.getItemTotal(),
                                                item.getStatus())).toList(),
                                invoice.getGeneratedAt(),
                                invoice.getAdditionalWalkInDetails(),
                                invoice.getInvoiceTotal(),
                                invoice.getStatus())).toList();
        }

        public InvoiceResponseDto viewAppointmentInvoice(UUID appointmentId) {

                Appointment appointment = appointmentRepository.findById(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such active appointment found."));

                Invoice invoice = invoiceRepository.findByAppointment(appointment).orElse(null);
                if (invoice == null)
                        return null;

                return new InvoiceResponseDto(
                                invoice.getId(),
                                (invoice.getHospital() != null ? invoice.getHospital().getName() : null),
                                (invoice.getPatient() != null ? invoice.getPatient().getEmail() : null),
                                (invoice.getAppointment() != null ? invoice.getAppointment().getId() : null),
                                invoice.getItems().stream().map(item -> new InvoiceItemResponseDto(
                                                item.getInvoice().getId(),
                                                item.getInvoiceType(),
                                                item.getInvoiceDetails(),
                                                item.getItemTotal(),
                                                item.getStatus())).toList(),
                                invoice.getGeneratedAt(),
                                invoice.getAdditionalWalkInDetails(),
                                invoice.getInvoiceTotal(),
                                invoice.getStatus());
        }

        public InvoiceResponseDto viewInvoice(UUID invoiceId) {

                Invoice invoice = invoiceRepository.findById(invoiceId).orElse(null);
                if (invoice == null)
                        return null;

                return new InvoiceResponseDto(
                                invoice.getId(),
                                (invoice.getHospital() != null ? invoice.getHospital().getName() : null),
                                (invoice.getPatient() != null ? invoice.getPatient().getEmail() : null),
                                (invoice.getAppointment() != null ? invoice.getAppointment().getId() : null),
                                invoice.getItems().stream().map(item -> new InvoiceItemResponseDto(
                                                item.getInvoice().getId(),
                                                item.getInvoiceType(),
                                                item.getInvoiceDetails(),
                                                item.getItemTotal(),
                                                item.getStatus())).toList(),
                                invoice.getGeneratedAt(),
                                invoice.getAdditionalWalkInDetails(),
                                invoice.getInvoiceTotal(),
                                invoice.getStatus());
        }

        public List<InvoiceResponseDto> viewAllHospitalInvoices(UUID hospitalId) {
                Hospital hospital = hospitalRepository.findByIdAndStatus(hospitalId, HospitalStatus.ACTIVE)
                                .orElseThrow(() -> new ResourceNotFoundException("No such hospital exists."));

                List<Invoice> invoices = invoiceRepository.findByHospital(hospital);

                return invoices.stream().map(invoice -> new InvoiceResponseDto(
                                invoice.getId(),
                                (invoice.getHospital() != null ? invoice.getHospital().getName() : null),
                                (invoice.getPatient() != null ? invoice.getPatient().getEmail() : null),
                                (invoice.getAppointment() != null ? invoice.getAppointment().getId() : null),
                                invoice.getItems().stream().map(item -> new InvoiceItemResponseDto(
                                                item.getInvoice().getId(),
                                                item.getInvoiceType(),
                                                item.getInvoiceDetails(),
                                                item.getItemTotal(),
                                                item.getStatus())).toList(),
                                invoice.getGeneratedAt(),
                                invoice.getAdditionalWalkInDetails(),
                                invoice.getInvoiceTotal(),
                                invoice.getStatus())).toList();
        }

        @Auditable(action = "INVOICE_GENERATED", entityType = "HOSPITAL", entityId = "#request.hospitalId")
        public InvoiceResponseDto createInvoice(CreateInvoiceDto request) {

                Invoice invoice = new Invoice();

                if (request.getHospitalId() != null) {
                        Hospital hospital = hospitalRepository
                                        .findByIdAndStatus(request.getHospitalId(), HospitalStatus.ACTIVE)
                                        .orElseThrow(() -> new ResourceNotFoundException("No such hospital exists."));
                        invoice.setHospital(hospital);
                }
                if (request.getPatientId() != null) {
                        Users patient = userRepository.findById(request.getPatientId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No patient exists with this user id"));
                        invoice.setPatient(patient);
                }

                if (request.getAppointmentId() != null) {
                        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "No such appointment exists."));
                        invoice.setAppointment(appointment);
                }

                invoice.setAdditionalWalkInDetails(request.getAdditionalWalkInDetails());

                List<InvoiceItem> items = new ArrayList<>();

                BigDecimal total = BigDecimal.valueOf(0);

                for (CreateInvoiceItemDto item : request.getItems()) {
                        InvoiceItem newItem = new InvoiceItem();
                        newItem.setInvoice(invoice);
                        newItem.setInvoiceDetails(item.getInvoiceDetails());
                        newItem.setInvoiceType(item.getInvoiceType());
                        newItem.setItemTotal(item.getItemTotal());
                        newItem.setReferenceId(item.getReferenceId());
                        newItem.setStatus(InvoiceItemStatus.PAYMENT_PENDING);

                        total = total.add(item.getItemTotal());

                        items.add(invoiceItemRepository.save(newItem));
                }

                invoice.setItems(items);
                invoice.setInvoiceTotal(total);

                Invoice saved = invoiceRepository.save(invoice);

                if (saved.getPatient() != null) {
                        CreateNotificationDto notifcation = new CreateNotificationDto(
                                        saved.getPatient().getId(),
                                        "INVOICE_GENERATED",
                                        "Your latest hospital invoice is now ready. Please review and process your payment.");
                        notificationService.createNotification(notifcation);
                }

                return new InvoiceResponseDto(
                                saved.getId(),
                                (saved.getHospital() != null ? saved.getHospital().getName() : null),
                                (saved.getPatient() != null ? saved.getPatient().getEmail() : null),
                                (saved.getAppointment() != null ? saved.getAppointment().getId() : null),
                                saved.getItems().stream().map(item -> new InvoiceItemResponseDto(
                                                item.getInvoice().getId(),
                                                item.getInvoiceType(),
                                                item.getInvoiceDetails(),
                                                item.getItemTotal(),
                                                item.getStatus())).toList(),
                                saved.getGeneratedAt(),
                                saved.getAdditionalWalkInDetails(),
                                saved.getInvoiceTotal(),
                                saved.getStatus());
        }

        @Auditable(action = "INVOICE_ITEM_ADDED", entityType = "APPOINTMENT", entityId = "#appointmentId")
        // create invoice-item and add to an existing invoice for appointments
        public InvoiceResponseDto createInvoiceItem(UUID appointmentId, CreateInvoiceItemDto request) {
                Appointment appointment = appointmentRepository.findById(appointmentId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such appointment exists."));

                Invoice invoice = invoiceRepository.findByAppointment(appointment)
                                .orElseThrow(() -> new ResourceNotFoundException("No such appointment exists."));

                Invoice saved;

                if (invoice.getStatus() == InvoiceStatus.PAID) {
                        Invoice newInvoice = new Invoice();
                        newInvoice.setHospital(invoice.getHospital());
                        newInvoice.setPatient(invoice.getPatient());
                        newInvoice.setAppointment(invoice.getAppointment());
                        newInvoice.setAdditionalWalkInDetails(invoice.getAdditionalWalkInDetails());

                        newInvoice.setInvoiceTotal(BigDecimal.ZERO);

                        newInvoice = invoiceRepository.save(newInvoice);

                        InvoiceItem item = new InvoiceItem();
                        item.setInvoice(newInvoice);
                        item.setInvoiceDetails(request.getInvoiceDetails());
                        item.setInvoiceType(request.getInvoiceType());
                        item.setItemTotal(request.getItemTotal());
                        item.setReferenceId(request.getReferenceId());
                        item.setStatus(InvoiceItemStatus.PAYMENT_PENDING);

                        newInvoice.setInvoiceTotal(newInvoice.getInvoiceTotal().add(request.getItemTotal()));
                        newInvoice.getItems().add(invoiceItemRepository.save(item));

                        saved = invoiceRepository.save(newInvoice);
                } else {
                        InvoiceItem item = new InvoiceItem();
                        item.setInvoice(invoice);
                        item.setInvoiceDetails(request.getInvoiceDetails());
                        item.setInvoiceType(request.getInvoiceType());
                        item.setItemTotal(request.getItemTotal());
                        item.setReferenceId(request.getReferenceId());

                        invoice.setInvoiceTotal(invoice.getInvoiceTotal().add(request.getItemTotal()));
                        invoice.getItems().add(invoiceItemRepository.save(item));

                        saved = invoiceRepository.save(invoice);
                }

                CreateNotificationDto notification = new CreateNotificationDto(
                                saved.getPatient().getId(),
                                "NEW_INVOICE_ITEM_ADDED",
                                "New invoice item is added to your latest hospital invoice. Please review and process your payment.");
                notificationService.createNotification(notification);

                return new InvoiceResponseDto(
                                saved.getId(),
                                (saved.getHospital() != null ? saved.getHospital().getName() : null),
                                (saved.getPatient() != null ? saved.getPatient().getEmail() : null),
                                (saved.getAppointment() != null ? saved.getAppointment().getId() : null),
                                saved.getItems().stream().map(i -> new InvoiceItemResponseDto(
                                                i.getInvoice().getId(),
                                                i.getInvoiceType(),
                                                i.getInvoiceDetails(),
                                                i.getItemTotal(),
                                                i.getStatus())).toList(),
                                saved.getGeneratedAt(),
                                saved.getAdditionalWalkInDetails(),
                                saved.getInvoiceTotal(),
                                saved.getStatus());
        }

        @Auditable(action = "INVOICE_PAYMENT_PAID", entityType = "INVOICE", entityId = "#invoiceId")
        // clear-invoice-payment
        public String clearInvoicePayment(UUID invoiceId) {
                Invoice invoice = invoiceRepository.findById(invoiceId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such invoice exists."));

                for (InvoiceItem item : invoice.getItems()) {
                        item.setStatus(InvoiceItemStatus.PAID);
                }
                invoice.setStatus(InvoiceStatus.PAID);
                invoiceRepository.save(invoice);

                return "Payment Successfully. Invoice marked paid.";
        }

        @Auditable(action = "INVOICE_ITEM_PAYMENT_PAID", entityType = "INVOICE_ITEM", entityId = "#invoiceItemId")
        // clear-invoice-payment
        public String clearInvoiceItemPayment(UUID invoiceItemId) {
                InvoiceItem item = invoiceItemRepository.findById(invoiceItemId)
                                .orElseThrow(() -> new ResourceNotFoundException("No such invoice item exists."));

                item.setStatus(InvoiceItemStatus.PAID);
                invoiceItemRepository.save(item);

                boolean allPaid = true;
                for (InvoiceItem i : item.getInvoice().getItems()) {
                        if (!i.getStatus().equals(InvoiceItemStatus.PAID)) {
                                allPaid = false;
                        }
                }
                if (allPaid) {
                        item.getInvoice().setStatus(InvoiceStatus.PAID);
                        invoiceRepository.save(item.getInvoice());
                }
                return "Payment Successfully. Invoice Item marked paid.";
        }

}
