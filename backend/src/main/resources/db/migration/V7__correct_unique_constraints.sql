ALTER TABLE lab_order_item
DROP CONSTRAINT uq_laborderitem_labtest;

ALTER TABLE lab_order_item 
ADD	CONSTRAINT uq_laborderitem_labtest UNIQUE (lab_order_id, test_id);

ALTER TABLE prescription_item
DROP CONSTRAINT uq_prescriptionitem_medicine;

ALTER TABLE prescription_item
ADD	CONSTRAINT uq_prescriptionitem_medicine UNIQUE (prescription_id, medicine_id);