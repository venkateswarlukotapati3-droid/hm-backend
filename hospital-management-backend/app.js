const express = require("express");

const cors = require("cors");

const authRoutes = require("./routes/authRoutes")
const doctorRoutes = require("./routes/doctorRoutes")
const patientRoutes = require("./routes/patientRoutes")
const appointmentRoutes = require("./routes/appointmentRoutes");
const billRoutes=require("./routes/billRoutes")
const dashboardRoutes = require("./routes/dashboardRoutes");
const medicalRecordRoutes = require("./routes/medicalRecordRoutes");
const hospitalRoutes = require("./routes/hospitalRoutes");

const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded medical records & PDF attachments statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Deployment Health Check Route
app.get("/", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Hospital Management System Backend API is active and running",
  });
});


app.use("/api/auth",authRoutes);
app.use("/api/doctors",doctorRoutes)
app.use("/api/patients",patientRoutes)
app.use("/api/appointments", appointmentRoutes);
app.use("/api/bills",billRoutes)
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/hospital", hospitalRoutes);


module.exports=app;