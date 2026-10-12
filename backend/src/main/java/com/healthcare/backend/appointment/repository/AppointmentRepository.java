package com.healthcare.backend.appointment.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.enums.AppointmentStatus;
import com.healthcare.backend.hospital.entity.Hospital;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.department.entity.Department;


public interface AppointmentRepository extends JpaRepository<Appointment, UUID>{

    Optional<Appointment> findByIdAndStatus(UUID appointmentId, AppointmentStatus status);

    @Query("""
            SELECT a FROM Appointment a
            WHERE a.id = :appointmentId 
            AND (a.status != 'CANCELLED' OR a.status != 'COMPLETED') 
            """)
    Optional<Appointment> findByIdAndNotCancelledOrCompleted(@Param("appointmentId") UUID appointmentId);
    
    @Query("""
            SELECT a FROM Appointment a
            WHERE a.id = :appointmentId 
            AND a.status = 'IN_PROGRESS' 
            """)
    Optional<Appointment> findByIdAndInProgress(@Param("appointmentId") UUID appointmentId);

    List<Appointment> findByDoctor(HospitalUsersIdentity doctor);

    List<Appointment> findByDoctorAndAppointmentDate(
        HospitalUsersIdentity doctor,
        LocalDate appointmentDate
    );

    List<Appointment> findByDoctorAndAppointmentDateAndTimeSlot(
        HospitalUsersIdentity doctor,
        LocalDate appointmentDate,
        String timeSlot
    );

    List<Appointment> findByDoctorAndTimeSlot(
        HospitalUsersIdentity doctor,
        String timeSlot
    );

    List<Appointment> findByHospital(Hospital hospital);

    List<Appointment> findByHospitalAndAppointmentDate(
        Hospital hospital,
        LocalDate appointmentDate
    );

    List<Appointment> findByHospitalAndAppointmentDateAndTimeSlot(
        Hospital hospital,
        LocalDate appointmentDate,
        String timeSlot
    );

    List<Appointment> findByHospitalAndTimeSlot(
        Hospital hospital,
        String timeSlot
    );

    List<Appointment> findByPatient(HospitalUsersIdentity patient);

    List<Appointment> findByHospitalAndDoctorAndDepartmentAndPatientAndAppointmentDate(Hospital hospital, HospitalUsersIdentity doctor, Department department, HospitalUsersIdentity patient, LocalDate appointmentDate);
}
