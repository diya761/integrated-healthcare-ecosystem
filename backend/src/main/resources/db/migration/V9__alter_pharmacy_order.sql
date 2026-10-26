ALTER TABLE pharmacy_order DROP COLUMN patient_id;

ALTER TABLE pharmacy_order ADD COLUMN patient_id uuid;
ALTER TABLE pharmacy_order ADD CONSTRAINT fk_pharmacyorder_patient FOREIGN KEY (patient_id) REFERENCES users(id);

ALTER TABLE pharmacy_order ADD COLUMN created_by_id uuid NOT NULL;
ALTER TABLE pharmacy_order ADD CONSTRAINT fk_pharmacyorder_createdby FOREIGN KEY (created_by_id) REFERENCES users(id);

ALTER TABLE pharmacy_order_item ADD COLUMN status varchar(255) NULL;
ALTER TABLE pharmacy_order_item ADD CONSTRAINT pharmacy_order_item_status_check CHECK (((status)::text = ANY ((ARRAY['ORDER_PLACED'::character varying, 'COMPLETED'::character varying, 'NOT_AVAILABLE'::character varying])::text[])));

