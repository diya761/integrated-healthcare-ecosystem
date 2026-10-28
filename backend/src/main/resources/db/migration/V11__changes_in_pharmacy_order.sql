ALTER TABLE pharmacy_order ADD COLUMN submitted_at timestamp(6);

ALTER TABLE pharmacy_order 
DROP CONSTRAINT pharmacy_order_order_status_check;

ALTER TABLE pharmacy_order 
ADD CONSTRAINT pharmacy_order_order_status_check CHECK (((order_status)::text = ANY ((ARRAY['DRAFT'::character varying, 'IN_PROGRESS'::character varying, 'PENDING'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[])));

ALTER TABLE pharmacy_order ADD COLUMN total_amount numeric(38, 2) NULL;

ALTER TABLE pharmacy_order_item 
DROP CONSTRAINT uq_pharmacyorderitem_dispensed_medicine;

ALTER TABLE pharmacy_order_item 
ADD CONSTRAINT uk_pharmacy_prescription_dispensed UNIQUE (
        order_id, 
        prescription_item_id, 
        dispensed_medicine_id
);