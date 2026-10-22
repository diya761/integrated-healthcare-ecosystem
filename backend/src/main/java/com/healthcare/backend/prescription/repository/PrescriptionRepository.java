package com.healthcare.backend.prescription.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.prescription.entity.Prescription;

public interface PrescriptionRepository extends JpaRepository<Prescription, UUID> {

    Optional<Prescription> findByAppointment(Appointment appointment);

}
