ALTER TABLE hospital_join_requests
ADD COLUMN identity_id uuid NULL;

ALTER TABLE hospital_join_requests
ADD	CONSTRAINT fk_hospitaljoinrequests_hospitalusersidentity FOREIGN KEY (identity_id) REFERENCES hospital_users_identity(id);
