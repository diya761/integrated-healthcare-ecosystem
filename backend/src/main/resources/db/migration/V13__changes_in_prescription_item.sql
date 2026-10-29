ALTER TABLE prescription_item 
ALTER COLUMN consumption_dosage TYPE INTEGER USING consumption_dosage::integer;

ALTER TABLE prescription_item 
ALTER COLUMN frequency TYPE INTEGER USING frequency::integer;

ALTER TABLE prescription_item 
ALTER COLUMN consumption_duration TYPE INTEGER USING consumption_duration::integer;

ALTER TABLE prescription_item ADD duration_unit VARCHAR(255) NOT NULL;