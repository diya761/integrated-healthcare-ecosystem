package com.healthcare.backend.laborder.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.laborder.entity.LabOrder;
import java.util.List;
import java.util.Optional;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.appointment.entity.Appointment;



public interface LabOrderRepository extends JpaRepository<LabOrder, UUID>{

    List<LabOrder> findByHospital(Hospital hospital);

    Optional<LabOrder> findByAppointment(Appointment appointment);
}
