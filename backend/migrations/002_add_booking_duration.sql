-- Add appointment duration in minutes
ALTER TABLE appointments
ADD COLUMN duration SMALLINT UNSIGNED NOT NULL DEFAULT 30
AFTER time;

-- Index for staff availability checks
CREATE INDEX idx_appointments_staff_schedule
ON appointments (userId, staffId, date, time);

-- Index for customer availability checks
CREATE INDEX idx_appointments_customer_schedule
ON appointments (userId, customerId, date, time);