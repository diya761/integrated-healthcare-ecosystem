ALTER TABLE pharmacy_order 
  ADD COLUMN IF NOT EXISTS patient_email VARCHAR(255) NOT NULL DEFAULT '',
  DROP COLUMN IF EXISTS "additional_walkin_details";