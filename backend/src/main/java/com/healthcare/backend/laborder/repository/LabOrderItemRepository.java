package com.healthcare.backend.laborder.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.healthcare.backend.laborder.entity.LabOrderItem;

public interface LabOrderItemRepository extends JpaRepository<LabOrderItem, UUID> {

    @Query("""
            SELECT i FROM LabOrderItem i
            WHERE i.id = :itemId
            AND i.status NOT IN ('CANCELLED', 'COMPLETED')
            """)
    Optional<LabOrderItem> findByIdAndNotCancelledOrCompleted(@Param("itemId") UUID itemId);

    @Query("SELECT i FROM LabOrderItem i LEFT JOIN FETCH i.labTest t LEFT JOIN FETCH t.lab l WHERE l.id = :labId AND i.status NOT IN ('CANCELLED', 'DRAFT')")
    List<LabOrderItem> findByLabAndNotCancelledAndNotDraft(@Param("labId") UUID labId);

}
