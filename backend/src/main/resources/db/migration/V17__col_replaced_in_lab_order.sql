ALTER TABLE lab_order 
  ADD COLUMN IF NOT EXISTS patient_email VARCHAR(255) NOT NULL DEFAULT '',
  DROP COLUMN IF EXISTS "additional_details";

ALTER TABLE lab_order 
  DROP CONSTRAINT IF EXISTS lab_order_status_check;

ALTER TABLE lab_order 
  ADD CONSTRAINT lab_order_status_check 
  CHECK (status::text = ANY (ARRAY['DRAFT', 'PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']::text[]));


ALTER TABLE lab_order ADD COLUMN lab_id uuid;
ALTER TABLE lab_order ADD CONSTRAINT fk_laborder_lab FOREIGN KEY (lab_id) REFERENCES laboratory(id);
