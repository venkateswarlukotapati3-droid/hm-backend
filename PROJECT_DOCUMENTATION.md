# 🏥 Hospital Management System (HMS) — Comprehensive Project Documentation

---

## 1. Project Overview
The **Hospital Management System (HMS)** is a full-stack web application built to streamline operations in healthcare facilities. It automates administrative, medical, and financial workflows, including patient onboarding, doctor directory management, appointment booking, automated invoice generation, patient medical diagnostic logging, and role-based operational security.

---

## 2. Tech Stack & Architecture

### Backend Stack
- **Runtime**: Node.js
- **Web Framework**: Express.js
- **Database**: MySQL (using `mysql2` driver with promise pool)
- **Security & Auth**: JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcrypt`)
- **Middleware**: Custom Authentication (`authMiddleware.js`) & Role Authorization (`roleMiddleware.js`)

### Frontend Stack
- **Library**: React.js (NxtWave Style Class Components)
- **Build Tool**: Vite
- **State Management**: Local Component State (`this.state`) & Props-based state lifting in `App.jsx`
- **Session Persistence**: Browser Cookies (`js-cookie` package storing `jwt_token` and `user_info`)
- **API Communication**: Helper abstraction function `apiRequest()` handling JSON payloads & Bearer auth headers

---

## 3. Database Schema (6 Core Tables)

### 1. `users` Table (Authentication & Access Control)
- `id`: INT AUTO_INCREMENT PRIMARY KEY
- `name`: VARCHAR(255) NOT NULL
- `email`: VARCHAR(255) UNIQUE NOT NULL
- `password`: VARCHAR(255) NOT NULL (Bcrypt hashed)
- `role`: VARCHAR(50) NOT NULL DEFAULT 'receptionist' (`admin`, `doctor`, `receptionist`)
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

### 2. `patients` Table (Demographics)
- `id`: INT AUTO_INCREMENT PRIMARY KEY
- `name`: VARCHAR(255) NOT NULL
- `age`: INT NOT NULL
- `gender`: VARCHAR(20) NOT NULL
- `phone`: VARCHAR(20) NOT NULL
- `email`: VARCHAR(255)
- `blood_group`: VARCHAR(10) NOT NULL
- `address`: TEXT
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

### 3. `doctors` Table (Medical Staff Directory)
- `id`: INT AUTO_INCREMENT PRIMARY KEY
- `name`: VARCHAR(255) NOT NULL
- `specialization`: VARCHAR(255) NOT NULL
- `qualification`: VARCHAR(255)
- `experience`: VARCHAR(50)
- `phone`: VARCHAR(20)
- `email`: VARCHAR(255)
- `consultation_fee`: DECIMAL(10,2) DEFAULT 500.00
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

### 4. `appointments` Table (Scheduling System)
- `id`: INT AUTO_INCREMENT PRIMARY KEY
- `patient_id`: INT (FOREIGN KEY -> `patients.id`)
- `doctor_id`: INT (FOREIGN KEY -> `doctors.id`)
- `appointment_date`: DATE NOT NULL
- `appointment_time`: TIME NOT NULL
- `status`: VARCHAR(50) DEFAULT 'Pending' (`Pending`, `Confirmed`, `Completed`, `Cancelled`)
- `notes`: TEXT
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

### 5. `bills` Table (Billing & Invoicing)
- `id`: INT AUTO_INCREMENT PRIMARY KEY
- `appointment_id`: INT (FOREIGN KEY -> `appointments.id`)
- `consultation_fee`: DECIMAL(10,2) NOT NULL
- `medicine_fee`: DECIMAL(10,2) DEFAULT 0.00
- `lab_fee`: DECIMAL(10,2) DEFAULT 0.00
- `total_amount`: DECIMAL(10,2) GENERATED ALWAYS AS (consultation_fee + medicine_fee + lab_fee)
- `payment_status`: VARCHAR(50) DEFAULT 'Unpaid' (`Unpaid`, `Paid`)
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

### 6. `medical_records` Table (Clinical Records)
- `id`: INT AUTO_INCREMENT PRIMARY KEY
- `patient_id`: INT (FOREIGN KEY -> `patients.id`)
- `doctor_id`: INT (FOREIGN KEY -> `doctors.id`)
- `diagnosis`: TEXT NOT NULL
- `prescription`: TEXT NOT NULL
- `remarks`: TEXT
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

---

## 4. Role-Based Access Control (RBAC) & Operations Matrix

Access control is strictly enforced on the server using `roleMiddleware(...roles)`.

| Operation / Feature | Receptionist (`receptionist`) | Doctor (`doctor`) | Administrator (`admin`) |
| :--- | :---: | :---: | :---: |
| **View Patients List** | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Add / Edit Patient Records** | ✅ Allowed | ❌ **Restricted** | ✅ Allowed |
| **Delete Patient Records** | ❌ **Restricted** | ❌ **Restricted** | ✅ Allowed |
| **View Doctors Directory** | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Add / Edit / Delete Doctor Profiles** | ❌ **Restricted** | ❌ **Restricted** | ✅ Allowed |
| **Book & Cancel Appointments** | ✅ Allowed | ✅ Allowed | ✅ Allowed |
| **Create & Process Invoices (Bills)** | ✅ Allowed | ❌ **Restricted** | ✅ Allowed |
| **View Hospital Revenue Reports** | ✅ Allowed | ❌ **Restricted** | ✅ Allowed |
| **View & Write Medical Records** | ❌ **Restricted** | ✅ Allowed | ✅ Allowed (View only) |
| **Delete Medical Records** | ❌ **Restricted** | ❌ **Restricted** | ✅ Allowed |

---

## 5. End-to-End Application Workflows

### 1. User Authentication & Authorization Flow
1. User logs in with Email & Password via `Auth.jsx`.
2. Backend verifies hash with `bcrypt.compare()` and generates a JWT signed with user's `id` and `role`.
3. Frontend stores `token` and `user` object in `localStorage`.
4. On every subsequent HTTP request, `apiRequest()` retrieves `token` and adds header:
   `Authorization: Bearer <token>`
5. `authMiddleware.js` verifies the JWT signature and populates `req.user`.
6. `roleMiddleware.js` validates if `req.user.role` matches allowed roles for that route.

### 2. Patient Registration Workflow
1. Receptionist or Admin fills out the form in `Patients.jsx`.
2. Frontend sends `POST /api/patients`.
3. Server executes SQL INSERT statement and returns success response.
4. Component re-triggers `this.fetchPatients()` in `componentDidMount` style to dynamically update table.

### 3. Appointment Scheduling Workflow
1. `Appointments.jsx` calls `componentDidMount()` to fetch `patients` list and `doctors` list.
2. Select drop-down items are populated with Patient names and Doctor names.
3. Form submits selected `patient_id`, `doctor_id`, `appointment_date`, and `appointment_time`.
4. Endpoint `POST /api/appointments` saves the appointment in `Pending` state.

### 4. Invoicing & Billing Workflow
1. Staff selects an Appointment from the dropdown in `Bills.jsx`.
2. Input fields accept consultation fee, medicine costs, and lab fees.
3. `POST /api/bills` computes total amount automatically in MySQL.
4. Unpaid bills display a **Mark Paid** button, which calls `PATCH /api/bills/:id/pay` to change state to `Paid`.

### 5. Medical Diagnostic Log Workflow
1. Doctor logs into the portal and navigates to **Medical Records**.
2. Doctor selects patient, inputs Diagnosis, Prescribed Medicines, and Clinical Remarks.
3. `POST /api/medical-records` saves the clinical record (Restricted from Receptionists).

---

## 6. Complete REST API Endpoint Reference

| HTTP Method | Route Endpoint | Required Auth & Roles | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register new staff user |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token |
| `GET` | `/api/patients` | Authenticated (All Roles) | Get all patient records |
| `GET` | `/api/patients/:id` | Authenticated (All Roles) | Get patient by ID |
| `POST` | `/api/patients` | `admin`, `receptionist` | Register a new patient |
| `PUT` | `/api/patients/:id` | `admin`, `receptionist` | Update patient profile details |
| `DELETE` | `/api/patients/:id` | `admin` | Delete patient profile |
| `GET` | `/api/doctors` | Authenticated (All Roles) | Get list of doctors |
| `POST` | `/api/doctors` | `admin` | Add new doctor |
| `PUT` | `/api/doctors/:id` | `admin` | Update doctor details |
| `DELETE` | `/api/doctors/:id` | `admin` | Delete doctor profile |
| `GET` | `/api/appointments` | Authenticated (All Roles) | Get all appointments |
| `POST` | `/api/appointments` | Authenticated (All Roles) | Book an appointment |
| `DELETE` | `/api/appointments/:id` | Authenticated (All Roles) | Cancel an appointment |
| `GET` | `/api/bills` | Authenticated (All Roles) | Get all hospital bills |
| `POST` | `/api/bills` | `admin`, `receptionist` | Generate a new bill |
| `PATCH` | `/api/bills/:id/pay` | `admin`, `receptionist` | Mark bill as Paid |
| `DELETE` | `/api/bills/:id` | `admin` | Delete bill entry |
| `GET` | `/api/medical-records` | `admin`, `doctor` | Fetch medical diagnostic records |
| `POST` | `/api/medical-records` | `doctor` | Create new patient medical record |
| `DELETE` | `/api/medical-records/:id` | `admin` | Delete medical record |
| `GET` | `/api/dashboard` | `admin`, `receptionist`, `doctor` | Get high-level KPI overview stats |
| `GET` | `/api/dashboard/revenue` | `admin`, `receptionist` | Get total revenue statistics |

---

## 7. Frontend NxtWave React Router Architecture

The frontend uses standard **NxtWave style `react-router-dom`** with `BrowserRouter`, `Switch`, `Route`, `ProtectedRoute`, and `Redirect`:

```jsx
// App.jsx (NxtWave react-router-dom Layout)
import { BrowserRouter, Route, Switch, Redirect } from 'react-router-dom'

import Auth from './components/Auth'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import Patients from './components/Patients'
import Doctors from './components/Doctors'
import Appointments from './components/Appointments'
import Bills from './components/Bills'
import MedicalRecords from './components/MedicalRecords'
import NotFound from './components/NotFound'
import ProtectedRoute from './components/ProtectedRoute'

import './App.css'

const App = () => (
  <BrowserRouter>
    <div className="app-container">
      <Navbar />
      <main>
        <Switch>
          <Route exact path="/login" component={Auth} />
          <ProtectedRoute exact path="/" component={Dashboard} />
          <ProtectedRoute exact path="/patients" component={Patients} />
          <ProtectedRoute exact path="/doctors" component={Doctors} />
          <ProtectedRoute exact path="/appointments" component={Appointments} />
          <ProtectedRoute exact path="/bills" component={Bills} />
          <ProtectedRoute exact path="/records" component={MedicalRecords} />
          <Route path="/not-found" component={NotFound} />
          <Redirect to="/not-found" />
        </Switch>
      </main>
    </div>
  </BrowserRouter>
)

export default App
```

```jsx
// ProtectedRoute.jsx (NxtWave Authentication Guard with js-cookie)
import { Route, Redirect } from 'react-router-dom'
import Cookies from 'js-cookie'

const ProtectedRoute = (props) => {
  const token = Cookies.get('jwt_token')
  if (token === undefined) {
    return <Redirect to="/login" />
  }
  return <Route {...props} />
}

export default ProtectedRoute
```

---

## 8. Ready-To-Use Prompt for ChatGPT

When you copy or upload this document into **ChatGPT**, use this exact prompt:

> *"I am providing the complete technical documentation for my Hospital Management System (HMS) built with Node.js, Express, MySQL, and React Class Components. "
> "Please analyze the architecture, database schema, RBAC permissions, and REST API endpoints. I need you to help me prepare for a technical interview by asking me practice questions on system design, role authorization, React class component lifecycles, and database relationships based on this project."*
