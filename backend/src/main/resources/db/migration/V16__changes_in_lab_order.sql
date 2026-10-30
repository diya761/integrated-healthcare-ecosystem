ALTER TABLE lab_order ALTER COLUMN hospital_id DROP NOT NULL;

ALTER TABLE lab_order ADD COLUMN total_amount numeric(38, 2) NULL;

ALTER TABLE invoice ALTER COLUMN hospital_id DROP NOT NULL;
