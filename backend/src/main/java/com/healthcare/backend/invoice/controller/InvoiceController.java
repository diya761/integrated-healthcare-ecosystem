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
    // patient itself, hospital admin can view a particular patient's invoices
    // @PreAuthorize("@hospitalSecurity.canViewPatientInvoice(#patientEmail, 'VIEW_PATIENT_INVOICES')")
    public ResponseEntity<List<InvoiceResponseDto>> viewPatientInvoices(
        @RequestParam UUID patientId
    ) {
        List<InvoiceResponseDto> response = invoiceService.viewPatientInvoices(patientId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/appointment")
    public ResponseEntity<InvoiceResponseDto> viewAppointmentInvoice(
       @RequestParam UUID appointmentId
    ) {
        InvoiceResponseDto response = invoiceService.viewAppointmentInvoice(appointmentId);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/view")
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
