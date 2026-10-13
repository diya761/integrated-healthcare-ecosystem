-- hospitals definition

CREATE TABLE hospitals (
	id uuid NOT NULL,
	address_line varchar(255) NULL,
	city varchar(255) NULL,
	country varchar(255) NULL,
	pin_code varchar(255) NULL,
	state varchar(255) NULL,
	admin_email varchar(255) NOT NULL,
	created_at timestamp(6) NOT NULL,
	email varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	phone varchar(255) NOT NULL,
	registration_no varchar(255) NOT NULL,
	status varchar(255) NOT NULL,
	updated_at timestamp(6) NOT NULL,
	CONSTRAINT hospitals_pkey PRIMARY KEY (id),
	CONSTRAINT hospitals_status_check CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'INACTIVE'::character varying])::text[]))),
	CONSTRAINT uq_hospital_name_email UNIQUE (name, email)
);


-- medicine definition

CREATE TABLE medicine (
	id uuid NOT NULL,
	brand_name varchar(255) NULL,
	dosage_form varchar(255) NULL,
	generic_name varchar(255) NOT NULL,
	manufacturer varchar(255) NOT NULL,
	requires_prescription bool NOT NULL,
	strength varchar(255) NOT NULL,
	CONSTRAINT medicine_pkey PRIMARY KEY (id)
);


-- new_hospital_requests definition

CREATE TABLE new_hospital_requests (
	id uuid NOT NULL,
	address_line varchar(255) NULL,
	city varchar(255) NULL,
	country varchar(255) NULL,
	pin_code varchar(255) NULL,
	state varchar(255) NULL,
	date_of_birth date NULL,
	email varchar(255) NULL,
	first_name varchar(255) NULL,
	last_name varchar(255) NULL,
	phone varchar(255) NULL,
	admin_email varchar(255) NULL,
	created_at timestamp(6) NOT NULL,
	hospital_email varchar(255) NOT NULL,
	hospital_name varchar(255) NOT NULL,
	hospital_phone varchar(255) NOT NULL,
	registration_no varchar(255) NOT NULL,
	status varchar(255) NULL,
	updated_at timestamp(6) NOT NULL,
	CONSTRAINT new_hospital_requests_pkey PRIMARY KEY (id),
	CONSTRAINT new_hospital_requests_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying])::text[])))
);


-- "permission" definition

CREATE TABLE "permission" (
	id uuid NOT NULL,
	description varchar(255) NULL,
	"name" varchar(255) NOT NULL,
	CONSTRAINT permission_pkey PRIMARY KEY (id)
);


-- users definition

CREATE TABLE users (
	id uuid NOT NULL,
	email varchar(255) NOT NULL,
	enabled bool NOT NULL,
	"password" varchar(255) NOT NULL,
	CONSTRAINT uq_users_email UNIQUE (email),
	CONSTRAINT users_pkey PRIMARY KEY (id)
);


-- audit_log definition

CREATE TABLE audit_log (
	id uuid NOT NULL,
	"action" varchar(255) NULL,
	entity_id varchar(255) NULL,
	entity_type varchar(255) NULL,
	user_id uuid NULL,
	CONSTRAINT audit_log_pkey PRIMARY KEY (id),
	CONSTRAINT fk_auditlog_user FOREIGN KEY (user_id) REFERENCES users(id)
);


-- department definition

CREATE TABLE department (
	id uuid NOT NULL,
	active bool NOT NULL,
	"name" varchar(255) NULL,
	hospital_id uuid NOT NULL,
	CONSTRAINT department_pkey PRIMARY KEY (id),
	CONSTRAINT fk_department_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);


-- laboratory definition

CREATE TABLE laboratory (
	id uuid NOT NULL,
	active bool NULL,
	"name" varchar(255) NOT NULL,
	hospital_id uuid NOT NULL,
	CONSTRAINT laboratory_pkey PRIMARY KEY (id),
	CONSTRAINT fk_laboratory_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);


-- notification definition

CREATE TABLE notification (
	id uuid NOT NULL,
	created_at timestamp(6) NOT NULL,
	message varchar(255) NOT NULL,
	title varchar(255) NOT NULL,
	sent_to_user_id uuid NOT NULL,
	CONSTRAINT notification_pkey PRIMARY KEY (id),
	CONSTRAINT fk_notification_touser FOREIGN KEY (sent_to_user_id) REFERENCES users(id)
);


-- pharmacy definition

CREATE TABLE pharmacy (
	id uuid NOT NULL,
	active bool NULL,
	additional_details jsonb NULL,
	address_line varchar(255) NULL,
	city varchar(255) NULL,
	country varchar(255) NULL,
	pin_code varchar(255) NULL,
	state varchar(255) NULL,
	email varchar(255) NOT NULL,
	licence_number varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	operating_hours varchar(255) NULL,
	phone_number varchar(255) NOT NULL,
	hospital_id uuid NOT NULL,
	CONSTRAINT pharmacy_pkey PRIMARY KEY (id),
	CONSTRAINT uq_pharmacy_licenceno UNIQUE (licence_number),
	CONSTRAINT fk_pharmacy_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);


-- pharmacy_inventory definition

CREATE TABLE pharmacy_inventory (
	id uuid NOT NULL,
	pharmacy_id uuid NOT NULL,
	CONSTRAINT pharmacy_inventory_pkey PRIMARY KEY (id),
	CONSTRAINT uq_inventor_pharmacy UNIQUE (pharmacy_id),
	CONSTRAINT fk_pharmacyinventory_pharmacy FOREIGN KEY (pharmacy_id) REFERENCES pharmacy(id)
);


-- pharmacy_inventory_item definition

CREATE TABLE pharmacy_inventory_item (
	id uuid NOT NULL,
	last_restocked_date date NULL,
	restock_indicator_level int4 NOT NULL,
	shelf_location varchar(255) NULL,
	stock_quantity int8 NOT NULL,
	unit_price numeric(38, 2) NOT NULL,
	medicine_id uuid NOT NULL,
	pharmacy_inventory_id uuid NOT NULL,
	CONSTRAINT pharmacy_inventory_item_pkey PRIMARY KEY (id),
	CONSTRAINT uq_pharmacyinventoryitem_medicine UNIQUE (medicine_id),
	CONSTRAINT fk_pharmacyinventoryitem_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(id),
	CONSTRAINT fk_pharmacyinventoryitem_pharmacyinventory FOREIGN KEY (pharmacy_inventory_id) REFERENCES pharmacy_inventory(id)
);


-- "role" definition

CREATE TABLE "role" (
	id uuid NOT NULL,
	active bool NULL,
	"name" varchar(255) NOT NULL,
	hospital_id uuid NULL,
	CONSTRAINT role_pkey PRIMARY KEY (id),
	CONSTRAINT uq_role_hospital UNIQUE (hospital_id, name),
	CONSTRAINT fk_role_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(id)
);


-- role_permission definition

CREATE TABLE role_permission (
	id uuid NOT NULL,
	permission_id uuid NOT NULL,
	role_id uuid NOT NULL,
	CONSTRAINT role_permission_pkey PRIMARY KEY (id),
	CONSTRAINT fk_rolepermission_role FOREIGN KEY (role_id) REFERENCES "role"(id),
	CONSTRAINT fk_rolepermission_permission FOREIGN KEY (permission_id) REFERENCES "permission"(id)
);


-- user_profile definition

CREATE TABLE user_profile (
	id uuid NOT NULL,
	active bool NULL,
	address_line varchar(255) NULL,
	city varchar(255) NULL,
	country varchar(255) NULL,
	pin_code varchar(255) NULL,
	state varchar(255) NULL,
	blood_group varchar(3) NULL,
	created_at timestamp(6) NOT NULL,
	date_of_birth date NOT NULL,
	first_name varchar(255) NOT NULL,
	last_name varchar(255) NULL,
	metadata jsonb NULL,
	phone varchar(255) NOT NULL,
	updated_at timestamp(6) NOT NULL,
	user_id uuid NOT NULL,
	CONSTRAINT uq_user UNIQUE (user_id),
	CONSTRAINT user_profile_pkey PRIMARY KEY (id),
	CONSTRAINT fk_userprofile_user FOREIGN KEY (user_id) REFERENCES users(id)
);


-- hospital_join_requests definition

CREATE TABLE hospital_join_requests (
	id uuid NOT NULL,
	consulation_fee numeric(38, 2) NULL,
	created_at timestamp(6) NOT NULL,
	metadata jsonb NULL,
	requested_role_name varchar(255) NOT NULL,
	status varchar(255) NOT NULL,
	department_id uuid NULL,
	hospital_id uuid NOT NULL,
	lab_id uuid NULL,
	pharmacy_id uuid NULL,
	user_id uuid NOT NULL,
	CONSTRAINT hospital_join_requests_pkey PRIMARY KEY (id),
	CONSTRAINT hospital_join_requests_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying])::text[]))),
	CONSTRAINT fk_hospitaljoinrequests_department FOREIGN KEY (department_id) REFERENCES department(id),
	CONSTRAINT fk_hospitaljoinrequests_pharmacy FOREIGN KEY (pharmacy_id) REFERENCES pharmacy(id),
	CONSTRAINT fk_hospitaljoinrequests_laboratory FOREIGN KEY (lab_id) REFERENCES laboratory(id),
	CONSTRAINT fk_hospitaljoinrequests_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
	CONSTRAINT fk_hospitaljoinrequests_user FOREIGN KEY (user_id) REFERENCES users(id)
);


-- hospital_users_identity definition

CREATE TABLE hospital_users_identity (
	id uuid NOT NULL,
	hospital_id uuid NULL,
	role_id uuid NOT NULL,
	user_id uuid NOT NULL,
	CONSTRAINT hospital_users_identity_pkey PRIMARY KEY (id),
	CONSTRAINT uq_hospital_user_role UNIQUE (hospital_id, user_id, role_id),
	CONSTRAINT fk_hospitalusersidentity_role FOREIGN KEY (role_id) REFERENCES "role"(id),
	CONSTRAINT fk_hospitalusersidentity_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
	CONSTRAINT fk_hospitalusersidentity_user FOREIGN KEY (user_id) REFERENCES users(id)
);


-- lab_test definition

CREATE TABLE lab_test (
	id uuid NOT NULL,
	desription varchar(255) NULL,
	"name" varchar(255) NOT NULL,
	price numeric(38, 2) NOT NULL,
	lab_id uuid NOT NULL,
	CONSTRAINT lab_test_pkey PRIMARY KEY (id),
	CONSTRAINT fk_labtest_laboratory FOREIGN KEY (lab_id) REFERENCES laboratory(id)
);


-- leave definition

CREATE TABLE leave (
	id uuid NOT NULL,
	end_date date NOT NULL,
	reason varchar(255) NULL,
	start_date date NOT NULL,
	status varchar(255) NULL,
	handled_by uuid NULL,
	hospital_id uuid NOT NULL,
	taken_by uuid NOT NULL,
	CONSTRAINT leave_pkey PRIMARY KEY (id),
	CONSTRAINT leave_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'APPROVED'::character varying, 'CANCELLED'::character varying, 'REJECTED'::character varying])::text[]))),
	CONSTRAINT fk_leave_takenby_hospitalusersidentity FOREIGN KEY (taken_by) REFERENCES hospital_users_identity(id),
	CONSTRAINT fk_leave_hospitals FOREIGN KEY (hospital_id) REFERENCES hospitals(id),
	CONSTRAINT fk_leave_handledby_hospitalusersidentity FOREIGN KEY (handled_by) REFERENCES hospital_users_identity(id)
);


-- doctor_department_fees definition

CREATE TABLE doctor_department_fees (
	doctor_id uuid NOT NULL,
	consultation_fee numeric(38, 2) NULL,
	department_id uuid NOT NULL,
	CONSTRAINT doctor_department_fees_pkey PRIMARY KEY (doctor_id, department_id),
	CONSTRAINT fk_doctordepartmentfees_doctor FOREIGN KEY (doctor_id) REFERENCES hospital_users_identity(id),
	CONSTRAINT fk_doctordepartmentfees_department FOREIGN KEY (department_id) REFERENCES department(id)
);


-- hospital_user_labs definition

CREATE TABLE hospital_user_labs (
	hospital_user_id uuid NOT NULL,
	lab_id uuid NOT NULL,
	CONSTRAINT fk_hospitaluserlabs_laboratory FOREIGN KEY (lab_id) REFERENCES laboratory(id),
	CONSTRAINT fk_hospitaluserlabs_user FOREIGN KEY (hospital_user_id) REFERENCES hospital_users_identity(id)
);


-- hospital_user_pharmacies definition

CREATE TABLE hospital_user_pharmacies (
	hospital_user_id uuid NOT NULL,
	pharmacy_id uuid NOT NULL,
	CONSTRAINT fk_hospitaluserpharmacies_pharmacy FOREIGN KEY (pharmacy_id) REFERENCES pharmacy(id),
	CONSTRAINT fk_hospitaluserpharmacies_user FOREIGN KEY (hospital_user_id) REFERENCES hospital_users_identity(id)
);


-- appointment definition

CREATE TABLE appointment (
	id uuid NOT NULL,
	appointment_date date NOT NULL,
	booked_at timestamp(6) NOT NULL,
	description varchar(255) NULL,
	status varchar(255) NULL,
	time_slot varchar(255) NULL,
	token_no varchar(255) NULL,
	department_id uuid NOT NULL,
	doctor_id uuid NOT NULL,
	hospital_id uuid NOT NULL,
	lab_order_id uuid NULL,
	patient_id uuid NOT NULL,
	prescription_id uuid NULL,
	CONSTRAINT appointment_pkey PRIMARY KEY (id),
	CONSTRAINT appointment_status_check CHECK (((status)::text = ANY ((ARRAY['SCHEDULED'::character varying, 'CHECKED_IN'::character varying, 'IN_PROGRESS'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying, 'RESCHEDULED'::character varying, 'NO_SHOW'::character varying])::text[]))),
	CONSTRAINT uq_appointment_lab_order UNIQUE (lab_order_id),
	CONSTRAINT uq_appointment_prescription UNIQUE (prescription_id)
);


-- ehr definition

CREATE TABLE ehr (
	id uuid NOT NULL,
	clinical_notes varchar(255) NOT NULL,
	diagnosis jsonb NOT NULL,
	vitals jsonb NULL,
	appointment_id uuid NULL,
	lab_order_id uuid NULL,
	prescription_id uuid NULL,
	CONSTRAINT ehr_pkey PRIMARY KEY (id),
	CONSTRAINT uq_ehr_lab_order UNIQUE (lab_order_id),
	CONSTRAINT uq_ehr_prescription UNIQUE (prescription_id),
	CONSTRAINT uq_ehr_appointment UNIQUE (appointment_id)
);


-- invoice definition

CREATE TABLE invoice (
	id uuid NOT NULL,
	additional_walkin_details jsonb NULL,
	generated_at timestamp(6) NOT NULL,
	invoice_total numeric(38, 2) NULL,
	status varchar(255) NULL,
	appointment_id uuid NULL,
	hospital_id uuid NOT NULL,
	patient_id uuid NULL,
	CONSTRAINT invoice_pkey PRIMARY KEY (id),
	CONSTRAINT invoice_status_check CHECK (((status)::text = ANY ((ARRAY['PAYMENT_PENDING'::character varying, 'PAID'::character varying])::text[]))),
	CONSTRAINT uq_invoice_appointment UNIQUE (appointment_id)
);


-- invoice_item definition

CREATE TABLE invoice_item (
	id uuid NOT NULL,
	invoice_details jsonb NULL,
	invoice_type varchar(255) NULL,
	item_total numeric(38, 2) NULL,
	reference_id uuid NOT NULL,
	invoice_id uuid NOT NULL,
	CONSTRAINT invoice_item_invoice_type_check CHECK (((invoice_type)::text = ANY ((ARRAY['CONSULTATION_FEE'::character varying, 'LAB_TESTS_FEE'::character varying, 'PHARMACY_ORDER_FEE'::character varying])::text[]))),
	CONSTRAINT invoice_item_pkey PRIMARY KEY (id)
);


-- lab_order definition

CREATE TABLE lab_order (
	id uuid NOT NULL,
	additional_details jsonb NULL,
	status varchar(255) NULL,
	appointment_id uuid NULL,
	created_by uuid NULL,
	hospital_id uuid NOT NULL,
	patient_id uuid NULL,
	CONSTRAINT lab_order_pkey PRIMARY KEY (id),
	CONSTRAINT lab_order_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'IN_PROGRESS'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[]))),
	CONSTRAINT uq_laborder_appointment UNIQUE (appointment_id)
);


-- lab_order_item definition

CREATE TABLE lab_order_item (
	id uuid NOT NULL,
	result_report_url varchar(255) NULL,
	status varchar(255) NULL,
	lab_order_id uuid NOT NULL,
	lab_staff_id uuid NULL,
	test_id uuid NOT NULL,
	order_items uuid NULL,
	CONSTRAINT lab_order_item_pkey PRIMARY KEY (id),
	CONSTRAINT lab_order_item_status_check CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'IN_PROGRESS'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[]))),
	CONSTRAINT uq_laborderitem_labtest UNIQUE (test_id)
);


-- pharmacy_order definition

CREATE TABLE pharmacy_order (
	id uuid NOT NULL,
	additional_walkin_details jsonb NULL,
	created_at timestamp(6) NOT NULL,
	order_status varchar(255) NULL,
	invoice_id uuid NOT NULL,
	patient_id uuid NULL,
	hospital_id uuid NOT NULL,
	prescription_id uuid NULL,
	CONSTRAINT pharmacy_order_order_status_check CHECK (((order_status)::text = ANY ((ARRAY['PENDING'::character varying, 'COMPLETED'::character varying, 'CANCELLED'::character varying])::text[]))),
	CONSTRAINT pharmacy_order_pkey PRIMARY KEY (id),
	CONSTRAINT uq_pharmacyorder_prescription UNIQUE (prescription_id),
	CONSTRAINT uq_pharmacyorder_invoice UNIQUE (invoice_id)
);


-- pharmacy_order_item definition

CREATE TABLE pharmacy_order_item (
	id uuid NOT NULL,
	dispensed_quantity int8 NULL,
	has_prescription bool NOT NULL,
	dispensed_medicine_id uuid NOT NULL,
	order_id uuid NOT NULL,
	prescription_item_id uuid NULL,
	CONSTRAINT pharmacy_order_item_pkey PRIMARY KEY (id),
	CONSTRAINT uq_pharmacyorderitem_prescription_item UNIQUE (prescription_item_id),
	CONSTRAINT uq_pharmacyorderitem_dispensed_medicine UNIQUE (dispensed_medicine_id)
);


-- prescription definition

CREATE TABLE prescription (
	id uuid NOT NULL,
	appointment_id uuid NOT NULL,
	CONSTRAINT prescription_pkey PRIMARY KEY (id),
	CONSTRAINT uq_prescription_appointment UNIQUE (appointment_id)
);


-- prescription_item definition

CREATE TABLE prescription_item (
	id uuid NOT NULL,
	additional_details varchar(255) NULL,
	consumption_dosage varchar(255) NOT NULL,
	consumption_duration varchar(255) NOT NULL,
	frequency varchar(255) NOT NULL,
	medicine_id uuid NULL,
	prescription_id uuid NOT NULL,
	CONSTRAINT prescription_item_pkey PRIMARY KEY (id),
	CONSTRAINT uq_prescriptionitem_medicine UNIQUE (medicine_id)
);


-- appointment foreign keys

ALTER TABLE appointment ADD CONSTRAINT fk_appointment_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(id);
ALTER TABLE appointment ADD CONSTRAINT fk_appointment_hospitals FOREIGN KEY (hospital_id) REFERENCES hospitals(id);
ALTER TABLE appointment ADD CONSTRAINT fk_appointment_laborder FOREIGN KEY (lab_order_id) REFERENCES lab_order(id);
ALTER TABLE appointment ADD CONSTRAINT fk_appointment_hospitalusersidentity FOREIGN KEY (patient_id) REFERENCES hospital_users_identity(id);
ALTER TABLE appointment ADD CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id) REFERENCES hospital_users_identity(id);
ALTER TABLE appointment ADD CONSTRAINT fk_appointment_department FOREIGN KEY (department_id) REFERENCES department(id);


-- ehr foreign keys

ALTER TABLE ehr ADD CONSTRAINT fk_ehr_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id);
ALTER TABLE ehr ADD CONSTRAINT fk_ehr_laborder FOREIGN KEY (lab_order_id) REFERENCES lab_order(id);
ALTER TABLE ehr ADD CONSTRAINT fk_ehr_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(id);


-- invoice foreign keys

ALTER TABLE invoice ADD CONSTRAINT fk_invoice_patient FOREIGN KEY (patient_id) REFERENCES hospital_users_identity(id);
ALTER TABLE invoice ADD CONSTRAINT fk_invoice_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id);
ALTER TABLE invoice ADD CONSTRAINT fk_invoice_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals(id);


-- invoice_item foreign keys

ALTER TABLE invoice_item ADD CONSTRAINT fk_invoiceitem_invoice FOREIGN KEY (invoice_id) REFERENCES invoice(id);


-- lab_order foreign keys

ALTER TABLE lab_order ADD CONSTRAINT fk_laborder_createdby FOREIGN KEY (created_by) REFERENCES hospital_users_identity(id);
ALTER TABLE lab_order ADD CONSTRAINT fk_laborder_hospitals FOREIGN KEY (hospital_id) REFERENCES hospitals(id);
ALTER TABLE lab_order ADD CONSTRAINT fk_laborder_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id);
ALTER TABLE lab_order ADD CONSTRAINT fk_laborder_patient FOREIGN KEY (patient_id) REFERENCES hospital_users_identity(id);


-- lab_order_item foreign keys

ALTER TABLE lab_order_item ADD CONSTRAINT fk_laborderitem_labstaff FOREIGN KEY (lab_staff_id) REFERENCES hospital_users_identity(id);
ALTER TABLE lab_order_item ADD CONSTRAINT fk_laborderitem_labtest FOREIGN KEY (test_id) REFERENCES lab_test(id);
ALTER TABLE lab_order_item ADD CONSTRAINT fk_laborderitem_laborderitems FOREIGN KEY (order_items) REFERENCES lab_order(id);
ALTER TABLE lab_order_item ADD CONSTRAINT fk_laborderitem__laborder FOREIGN KEY (lab_order_id) REFERENCES lab_order(id);


-- pharmacy_order foreign keys

ALTER TABLE pharmacy_order ADD CONSTRAINT fk_pharmacyorder_invoice FOREIGN KEY (invoice_id) REFERENCES invoice(id);
ALTER TABLE pharmacy_order ADD CONSTRAINT fk_pharmacyorder_pharmacy FOREIGN KEY (hospital_id) REFERENCES pharmacy(id);
ALTER TABLE pharmacy_order ADD CONSTRAINT fk_pharmacyorder_patient FOREIGN KEY (patient_id) REFERENCES hospital_users_identity(id);
ALTER TABLE pharmacy_order ADD CONSTRAINT fk_pharmacyorder_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(id);


-- pharmacy_order_item foreign keys

ALTER TABLE pharmacy_order_item ADD CONSTRAINT fk_pharmacyorderitem_pharmacyorder FOREIGN KEY (order_id) REFERENCES pharmacy_order(id);
ALTER TABLE pharmacy_order_item ADD CONSTRAINT fk_pharmacyorderitem_prescription FOREIGN KEY (prescription_item_id) REFERENCES prescription_item(id);
ALTER TABLE pharmacy_order_item ADD CONSTRAINT fk_pharmacyorderitem_medicine FOREIGN KEY (dispensed_medicine_id) REFERENCES pharmacy_inventory_item(id);


-- prescription foreign keys

ALTER TABLE prescription ADD CONSTRAINT fk_prescription_appointment FOREIGN KEY (appointment_id) REFERENCES appointment(id);


-- prescription_item foreign keys

ALTER TABLE prescription_item ADD CONSTRAINT fk_prescriptionitem_medicine FOREIGN KEY (medicine_id) REFERENCES medicine(id);
ALTER TABLE prescription_item ADD CONSTRAINT fk_prescriptionitem_prescription FOREIGN KEY (prescription_id) REFERENCES prescription(id);