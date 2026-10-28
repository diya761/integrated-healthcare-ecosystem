ALTER TABLE lab_order DROP CONSTRAINT fk_laborder_createdby;

ALTER TABLE lab_order ADD CONSTRAINT fk_laborder_createdby FOREIGN KEY (created_by) REFERENCES users(id);

DROP TABLE lab_test_request;

ALTER TABLE lab_order_item ADD COLUMN conducted_by_id uuid;
ALTER TABLE lab_order_item ADD CONSTRAINT fk_laborderitem_conductedby FOREIGN KEY (conducted_by_id) REFERENCES hospital_users_identity(id);

ALTER TABLE lab_order_item ADD COLUMN requested_by_id uuid NULL;
ALTER TABLE lab_order_item ADD CONSTRAINT fk_laborderitem_requestedby FOREIGN KEY (requested_by_id) REFERENCES users(id);


ALTER TABLE lab_order_item ADD requested_at timestamp(6);

ALTER TABLE lab_order_item ADD scheduled_date DATE NULL;
ALTER TABLE lab_order_item ADD scheduled_time TIME NULL;

ALTER TABLE lab_order_item ADD lab_instructions varchar(355) NULL;


ALTER TABLE lab_order_item 
DROP CONSTRAINT lab_order_item_status_check; 

ALTER TABLE lab_order_item 
ADD	CONSTRAINT lab_order_item_status_check CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'PENDING'::character varying, 'SCHEDULED'::character varying, 'IN_PROGRESS'::character varying, 'COMPLETED'::character varying, 'NO_SHOW'::character varying, 'RESCHEDULED'::character varying, 'CANCELLED'::character varying])::text[])));
