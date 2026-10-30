package com.healthcare.backend.laborder.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.laborder.entity.LabOrder;

import java.util.List;
import java.util.Optional;

import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.laborder.enums.LabOrderStatusEnum;



public interface LabOrderRepository extends JpaRepository<LabOrder, UUID> {

    List<LabOrder> findByHospital(Hospital hospital);
    
    Optional<LabOrder> findByAppointment(Appointment appointment);

    @Query("""
            SELECT o FROM LabOrder o
            WHERE o.id = :orderId
            AND o.status NOT IN ('CANCELLED', 'COMPLETED')
            """)
    Optional<LabOrder> findByIdAndNotCancelledOrCompleted(@Param("orderId") UUID orderId);

    List<LabOrder> findByPatient(Users patient);

    Optional<LabOrder> findByPatientAndStatus(Users patient, LabOrderStatusEnum status);

    Optional<LabOrder> findByCreatedByAndStatus(Users createdBy, LabOrderStatusEnum status);

}
