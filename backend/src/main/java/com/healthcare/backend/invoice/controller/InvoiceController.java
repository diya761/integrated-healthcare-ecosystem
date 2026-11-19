package com.healthcare.backend.invoice.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.healthcare.backend.invoice.dto.InvoiceResponseDto;
import com.healthcare.backend.invoice.service.InvoiceService;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;



@RestController 
@RequestMapping("/invoice")
public class InvoiceController {

    private InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService){
        this.invoiceService = invoiceService;
    }

    @GetMapping("/patient/view-all")
    // patient itself can view their invoices
    @PreAuthorize("@hospitalSecurity.canViewPatientInvoice(#patientId, 'VIEW_PATIENT_INVOICES')")
    public ResponseEntity<List<InvoiceResponseDto>> viewPatientInvoices(
        @RequestParam UUID patientId
    ) {
        List<InvoiceResponseDto> response = invoiceService.viewPatientInvoices(patientId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/appointment")
    // only patient can view their appointment's invoice
    @PreAuthorize("@hospitalSecurity.canViewInvoice(#appointmentId, 'VIEW_APPOINTMENT_INVOICE')")
    public ResponseEntity<InvoiceResponseDto> viewAppointmentInvoice(
       @RequestParam UUID appointmentId
    ) {
        InvoiceResponseDto response = invoiceService.viewAppointmentInvoice(appointmentId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view")
    // a person can view only their invoice details
    @PreAuthorize("@hospitalSecurity.canViewInvoice(#invoiceId, 'VIEW_INVOICE_DETAILS')")
    public ResponseEntity<InvoiceResponseDto> viewInvoice(
       @RequestParam UUID invoiceId
    ) {
        InvoiceResponseDto response = invoiceService.viewInvoice(invoiceId);

        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/hospital/view-all")
    // Only Hospital Admin can view all the invoices of a hospital
    @PreAuthorize("@hospitalSecurity.hasHospitalPermission(#hospitalId, 'VIEW_HOSPITAL_INVOICES')")
    public ResponseEntity<List<InvoiceResponseDto>> viewAllHospitalInvoices(
        @RequestParam UUID hospitalId
    ) { 
        List<InvoiceResponseDto> response = invoiceService.viewAllHospitalInvoices(hospitalId);

        return ResponseEntity.ok(response);
    }
}
