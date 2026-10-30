ALTER TABLE invoice DROP CONSTRAINT fk_invoice_patient;

ALTER TABLE invoice ADD CONSTRAINT fk_invoice_patient FOREIGN KEY (patient_id) REFERENCES users(id);

ALTER TABLE invoice_item 
ADD COLUMN status VARCHAR(255) NOT NULL DEFAULT 'PAYMENT_PENDING';

ALTER TABLE invoice_item 
ADD	CONSTRAINT invoice_item_status_check CHECK (((status)::text = ANY ((ARRAY['PAYMENT_PENDING'::character varying, 'PAID'::character varying, 'PAYMENT_NOT_REQUIRED'::character varying])::text[])));

ALTER TABLE lab_order DROP CONSTRAINT fk_laborder_patient;

ALTER TABLE lab_order ADD CONSTRAINT fk_laborder_patient FOREIGN KEY (patient_id) REFERENCES users(id);
