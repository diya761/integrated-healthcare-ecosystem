package com.healthcare.backend.invoice.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.healthcare.backend.invoice.entity.InvoiceItem;

public interface InvoiceItemRepository extends JpaRepository<InvoiceItem, UUID>{

}
