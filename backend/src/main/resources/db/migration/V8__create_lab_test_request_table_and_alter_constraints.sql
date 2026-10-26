CREATE TABLE lab_test_request (
	id uuid NOT NULL,
	lab_order_id uuid NOT NULL,
	test_id uuid NOT NULL,
	conducted_by_id uuid,
	result_report_url varchar(255) NULL,
	requested_staff_email varchar(255) NULL,
	created_at timestamp(6) NOT NULL,
	updated_at timestamp(6) NOT NULL,
	lab_id uuid NOT NULL,
	CONSTRAINT lab_test_request_pkey PRIMARY KEY (id),
    CONSTRAINT fk_labtestrequest_laborder FOREIGN KEY (lab_order_id) REFERENCES lab_order(id),
	CONSTRAINT fk_labtestrequest_labtest FOREIGN KEY (test_id) REFERENCES lab_test(id),
	CONSTRAINT fk_labtestrequest_conductedby FOREIGN KEY (conducted_by_id) REFERENCES hospital_users_identity(id),
    CONSTRAINT fk_labtestrequest_laboratory FOREIGN KEY (lab_id) REFERENCES laboratory(id),
    CONSTRAINT uq_laborder_labtest UNIQUE (lab_order_id, test_id)
);

ALTER TABLE pharmacy_order 
DROP CONSTRAINT pharmacy_order_order_status_check;

ALTER TABLE pharmacy_order 
ADD CONSTRAINT pharmacy_order_order_status_check CHECK (((order_status)::text = ANY ((ARRAY['DRAFT'::character varying, 'PENDING'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[])));


ALTER TABLE pharmacy_order 
DROP CONSTRAINT uq_pharmacyorder_prescription;

ALTER TABLE pharmacy_order_item
ADD COLUMN requested_quantity int8 NOT NULL;

ALTER TABLE pharmacy_order_item
ADD COLUMN 	unit_price numeric(38, 2) NOT NULL;

ALTER TABLE pharmacy_order ALTER COLUMN invoice_id DROP NOT NULL;


ALTER TABLE pharmacy_order DROP COLUMN hospital_id;
ALTER TABLE pharmacy_order ADD COLUMN pharmacy_id uuid;
ALTER TABLE pharmacy_order ADD CONSTRAINT fk_pharmacyorder_pharmacy FOREIGN KEY (pharmacy_id) REFERENCES pharmacy(id);

ALTER TABLE pharmacy_order_item ADD COLUMN pharmacy_id uuid NOT NULL;
ALTER TABLE pharmacy_order_item ADD CONSTRAINT fk_pharmacyorderitem_pharmacy FOREIGN KEY (pharmacy_id) REFERENCES pharmacy(id);
