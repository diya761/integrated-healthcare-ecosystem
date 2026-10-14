ALTER TABLE hospital_join_requests 
DROP CONSTRAINT hospital_join_requests_status_check;

ALTER TABLE hospital_join_requests 
ADD CONSTRAINT hospital_join_requests_status_check 
CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'DELETED'));
