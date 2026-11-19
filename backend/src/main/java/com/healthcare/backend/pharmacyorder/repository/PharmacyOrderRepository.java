package com.healthcare.backend.pharmacyorder.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.pharmacyorder.entity.PharmacyOrder;
import java.util.List;
import java.util.Optional;

import com.healthcare.backend.pharmacyorder.enums.OrderStatusEnum;
import com.healthcare.backend.prescription.entity.Prescription;
import com.healthcare.backend.user.entity.Users;
import com.healthcare.backend.pharmacy.entity.Pharmacy;

public interface PharmacyOrderRepository extends JpaRepository<PharmacyOrder, UUID> {

        List<PharmacyOrder> findByPharmacyAndOrderStatusNot(Pharmacy pharmacy, OrderStatusEnum orderStatus);

        List<PharmacyOrder> findByPharmacy(Pharmacy pharmacy);

        List<PharmacyOrder> findByPrescriptionAndOrderStatusOrderByCreatedAt(Prescription prescription,
                        OrderStatusEnum orderStatus);

        Optional<PharmacyOrder> findByIdAndOrderStatus(UUID id, OrderStatusEnum orderStatus);

        Optional<PharmacyOrder> findByPrescriptionAndPharmacyAndPatientAndOrderStatus(Prescription prescription,
                        Pharmacy pharmacy, Users patient, OrderStatusEnum orderStatus);

        Optional<PharmacyOrder> findByPharmacyAndPatientAndOrderStatus(Pharmacy pharmacy, Users patient,
                        OrderStatusEnum orderStatus);

        List<PharmacyOrder> findByPatient(Users patient);

        List<PharmacyOrder> findByPharmacyAndCreatedByAndOrderStatus(Pharmacy pharmacy, Users createdBy,
                        OrderStatusEnum orderStatus);

        List<PharmacyOrder> findByPharmacyAndOrderStatus(Pharmacy pharmacy, OrderStatusEnum orderStatus);
}