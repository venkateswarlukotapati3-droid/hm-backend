-- =======================================================
-- Hospital Management System (HMS) - Multi-Tenant Schema & Seed Data
-- Compatible with MySQL 8.0+, MariaDB, TiDB, Railway, Aiven, Cleardb
-- =======================================================

-- If running locally on a fresh MySQL instance, uncomment the next 2 lines:
-- CREATE DATABASE IF NOT EXISTS hospital_db;
-- USE hospital_db;

-- 1. Organizations / Hospitals Table (Multi-Tenancy Root)
CREATE TABLE IF NOT EXISTS hospitals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  address TEXT,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users Table (Authentication & Access Control with Organization Link)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL DEFAULT 1,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'receptionist',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

-- 3. Patients Table (Demographics & Profiles scoped to Hospital)
CREATE TABLE IF NOT EXISTS patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL DEFAULT 1,
  name VARCHAR(255) NOT NULL,
  age INT NOT NULL,
  gender VARCHAR(20) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  blood_group VARCHAR(10) NOT NULL,
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

-- 4. Doctors Table (Medical Staff Directory scoped to Hospital)
CREATE TABLE IF NOT EXISTS doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL DEFAULT 1,
  name VARCHAR(255) NOT NULL,
  specialization VARCHAR(255) NOT NULL,
  qualification VARCHAR(255),
  experience VARCHAR(50),
  phone VARCHAR(20),
  email VARCHAR(255),
  consultation_fee DECIMAL(10,2) DEFAULT 500.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE
);

-- 5. Appointments Table (Scheduling System scoped to Hospital)
CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL DEFAULT 1,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- 6. Bills Table (Billing & Invoicing scoped to Hospital)
CREATE TABLE IF NOT EXISTS bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL DEFAULT 1,
  appointment_id INT NOT NULL,
  consultation_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  medicine_fee DECIMAL(10,2) DEFAULT 0.00,
  lab_fee DECIMAL(10,2) DEFAULT 0.00,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  payment_status VARCHAR(50) DEFAULT 'Unpaid',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);

-- 7. Medical Records Table (Clinical Diagnostic Records scoped to Hospital)
CREATE TABLE IF NOT EXISTS medical_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  hospital_id INT NOT NULL DEFAULT 1,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  diagnosis TEXT NOT NULL,
  prescription TEXT NOT NULL,
  remarks TEXT,
  pdf_file VARCHAR(500) DEFAULT NULL,
  email_status VARCHAR(255) DEFAULT 'Not Sent',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (hospital_id) REFERENCES hospitals(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- =======================================================
-- Initial Seed Data
-- =======================================================

INSERT INTO hospitals (id, name, code, address, phone) VALUES
(1, 'City General Hospital', 'CITY-HOSP-001', '100 Medical Center Blvd, Metropolis', '9876543210')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO users (id, hospital_id, name, email, password, role) VALUES
(1, 1, 'System Administrator', 'admin@hospital.com', '$2b$10$T.PwnvDeI342Fj7y0Snr4uq1I.qxwpvAkNR4LVa0hBLKpGe.8wP5a', 'admin'),
(2, 1, 'Dr. Robert Smith', 'doctor@hospital.com', '$2b$10$hXBLPfqPDkDamhPSdDR/F.GaK28gFSJAVmDi9ODmnNUHHDUqQz3HO', 'doctor'),
(3, 1, 'Frontdesk Receptionist', 'receptionist@hospital.com', '$2b$10$x4dmuSf89cMOW8sPJvB9fevtzy5VJeGo2GHZQ0o0Tkq0hs4KI1gwq', 'receptionist')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO doctors (id, hospital_id, name, specialization, qualification, experience, phone, email, consultation_fee) VALUES
(1, 1, 'Dr. Robert Smith', 'Cardiology', 'MD, FACC', '12 Years', '9876543210', 'dr.robert@hospital.com', 750.00),
(2, 1, 'Dr. Emily Davis', 'Pediatrics', 'MBBS, DCH', '8 Years', '9876543211', 'dr.emily@hospital.com', 500.00),
(3, 1, 'Dr. Rajesh Verma', 'Orthopedics', 'MS (Ortho)', '15 Years', '9876543212', 'dr.rajesh@hospital.com', 600.00)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO patients (id, hospital_id, name, age, gender, phone, email, blood_group, address) VALUES
(1, 1, 'Alice Johnson', 29, 'Female', '9123456780', 'alice@gmail.com', 'O+', '123 Baker Street, Cityville'),
(2, 1, 'David Miller', 45, 'Male', '9123456781', 'david@gmail.com', 'A+', '456 Elm Street, Metropolis')
ON DUPLICATE KEY UPDATE id=id;
