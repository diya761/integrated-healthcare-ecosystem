package com.healthcare.backend.ehr.service;

import com.healthcare.backend.role.repository.RoleRepository;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.user.repository.UserRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.healthcare.backend.appointment.entity.Appointment;
import com.healthcare.backend.appointment.enums.AppointmentStatus;
import com.healthcare.backend.appointment.repository.AppointmentRepository;
import com.healthcare.backend.auditlog.annotation.Auditable;
import com.healthcare.backend.common.exception.RequiredIdentifierMissingException;
import com.healthcare.backend.common.exception.ResourceNotFoundException;
import com.healthcare.backend.ehr.dto.EhrRequestDto;
import com.healthcare.backend.ehr.dto.EhrResponseDto;
import com.healthcare.backend.ehr.entity.Ehr;
import com.healthcare.backend.ehr.repository.EhrRepository;
import com.healthcare.backend.hospital.entity.HospitalUsersIdentity;
import com.healthcare.backend.hospital.repository.HospitalJoinRepository;
import com.healthcare.backend.laborder.entity.LabOrder;
import com.healthcare.backend.laborder.repository.LabOrderRepository;
import com.healthcare.backend.role.entity.Role;

@Service
public class EhrService {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private EhrRepository ehrRepository;
    private AppointmentRepository appointmentRepository;
    private HospitalJoinRepository hospitalJoinRepository;
    private LabOrderRepository labOrderRepository;

    public EhrService(
            EhrRepository ehrRepository,
            AppointmentRepository appointmentRepository,
            HospitalJoinRepository hospitalJoinRepository,
            UserRepository userRepository,
            RoleRepository roleRepository,
            LabOrderRepository labOrderRepository) {
        this.ehrRepository = ehrRepository;
        this.appointmentRepository = appointmentRepository;
        this.hospitalJoinRepository = hospitalJoinRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.labOrderRepository = labOrderRepository;
    }

    @Auditable(
        action = "EHR_CREATED",
        entityType = "EHR"
    )
    public EhrResponseDto createEhr(EhrRequestDto request) {

        Ehr ehr = new Ehr();

        ehr.setClinicalNotes(request.getClinicalNotes());
        ehr.setDiagnosis(request.getDiagnosis());

        if (request.getVitals() != null)
            ehr.setVitals(request.getVitals());

        if (request.getAppointmentId() != null) {
            // only in-progress appointments allowed
            Appointment appointment = appointmentRepository.findByIdAndInProgress(request.getAppointmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("No related appointment exists."));
            ehr.setAppointment(appointment);

            if (appointment.getLabOrder() != null) {
                ehr.setLabOrder(appointment.getLabOrder());
            }
            if (appointment.getPrescription() != null){
                ehr.setPrescription(appointment.getPrescription());
            }

            // appointment marked as completed
            appointment.setStatus(AppointmentStatus.COMPLETED);
            appointmentRepository.save(appointment);

        } else {
            if (request.getLabOrderId() != null) {
                LabOrder labOrder = labOrderRepository.findById(request.getLabOrderId())
                        .orElseThrow(() -> new ResourceNotFoundException("No related lab order exists."));

                ehr.setLabOrder(labOrder);
            } else {
                throw new RequiredIdentifierMissingException("Either Appointment Id or Lab Order Id  is required.");
            }
        }

        Ehr saved = ehrRepository.save(ehr);

        return new EhrResponseDto(
                saved.getId(),
                saved.getAppointment().getId(),
                saved.getAppointment().getAppointmentDate(),
                saved.getClinicalNotes(),
                saved.getDiagnosis(),
                saved.getVitals(),
                saved.getLabOrder().getOrderItems(),
                null);
    }

    public List<EhrResponseDto> viewPatientEhrs(UUID patientId) {

        System.out.println(patientId);
        Users patient = userRepository.findByIdAndEnabledTrue(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("No such user exists"));

        List<Role> roles = roleRepository.findByNameAndActiveTrue("ROLE_PATIENT");

        System.out.println(roles);

        List<HospitalUsersIdentity> identities = new ArrayList<>();
        for (Role role : roles) {
            System.out.println(role.getName());
            identities.addAll(hospitalJoinRepository.findByUserAndRole(patient, role));
        }

        List<Appointment> appointments = new ArrayList<>();

        for (HospitalUsersIdentity identity : identities) {
            appointments.addAll(appointmentRepository.findByPatient(identity));
        }

        List<Ehr> ehrs = appointments.stream().map(a -> ehrRepository.findByAppointment(a)
                .orElseThrow(() -> new ResourceNotFoundException("No EHR found for appointment: " + a.getId())))
                .toList();

        return ehrs.stream().map(ehr -> new EhrResponseDto(
                ehr.getId(),
                ehr.getAppointment().getId(),
                ehr.getAppointment().getAppointmentDate(),
                ehr.getClinicalNotes(),
                ehr.getDiagnosis(),
                ehr.getVitals(),
                (ehr.getLabOrder() != null ? ehr.getLabOrder().getOrderItems() : null),
                ehr.getPrescription().getId())).toList();

    }
}
