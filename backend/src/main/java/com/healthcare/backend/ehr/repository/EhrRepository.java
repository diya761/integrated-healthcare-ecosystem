package com.healthcare.backend.ehr.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.ehr.entity.Ehr;
import java.util.Optional;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.laborder.entity.LabOrder;



public interface EhrRepository extends JpaRepository<Ehr, UUID>{

    Optional<Ehr> findByAppointment(Appointment appointment);

    Optional<Ehr> findByLabOrder(LabOrder labOrder);
}
