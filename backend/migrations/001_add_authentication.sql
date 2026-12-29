-- Create users table
CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    passwordHash VARCHAR(255) NOT NULL,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL,

    PRIMARY KEY (id),
    UNIQUE KEY email (email)
);

-- Update customers table
ALTER TABLE customers
    ADD COLUMN userId INT NOT NULL,
    DROP INDEX email,
    ADD UNIQUE KEY customers_user_id_email (userId, email),
    ADD CONSTRAINT fk_customers_user
        FOREIGN KEY (userId)
        REFERENCES users(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE;

-- Update staff table
ALTER TABLE staff
    ADD COLUMN userId INT NOT NULL,
    DROP INDEX email,
    ADD UNIQUE KEY staff_user_id_email (userId, email),
    ADD CONSTRAINT fk_staff_user
        FOREIGN KEY (userId)
        REFERENCES users(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE;

-- Update appointments table
ALTER TABLE appointments
    ADD COLUMN userId INT NOT NULL,
    ADD CONSTRAINT fk_appointments_user
        FOREIGN KEY (userId)
        REFERENCES users(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE;