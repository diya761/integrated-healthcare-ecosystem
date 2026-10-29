package com.healthcare.backend.invoice.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.invoice.entity.Invoice;
import java.util.List;
import java.util.Optional;

import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.appointment.entity.Appointment;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {

    List<Invoice> findByPatient(HospitalUsersIdentity patient);

    List<Invoice> findByHospital(Hospital hospital);

    Optional<Invoice> findByAppointment(Appointment appointment);

    Optional<Invoice> findByPatientAndAppointment(HospitalUsersIdentity patient, Appointment appointment);

    Optional<Invoice> findByAppointmentAndPatient(Appointment appointment, HospitalUsersIdentity patient);
}
