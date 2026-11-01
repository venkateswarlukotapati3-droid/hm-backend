import React, { Component } from "react";
import { apiRequest } from "../api";

/**
 * Appointments Component (NxtWave Style Appointments Feature)
 * -----------------------------------------------------------
 * 1. `componentDidMount()` loads appointments, patient list, and doctor list.
 * 2. Manages appointment scheduling form and cancellation actions.
 */
class Appointments extends Component {
  constructor(props) {
    super(props);
    this.state = {
      appointments: [],
      patients: [],
      doctors: [],
      loading: true,
      error: "",
      message: "",
      patient_id: "",
      doctor_id: "",
      appointment_date: new Date().toISOString().split("T")[0],
      appointment_time: "10:00",
      status: "Pending",
      notes: "",
    };
  }

  // Lifecycle Hook: Load data when component mounts
  componentDidMount() {
    this.fetchData();
  }

  // Fetch appointments, patients dropdown, and doctors dropdown
  fetchData = async () => {
    try {
      const appointments = await apiRequest("/appointments", "GET");
      const patients = await apiRequest("/patients", "GET");
      const doctors = await apiRequest("/doctors?limit=100", "GET");
      this.setState({ appointments, patients, doctors, loading: false });
    } catch (err) {
      this.setState({ error: err.message, loading: false });
    }
  };

  // Submit form to book appointment
  handleSubmit = async (e) => {
    e.preventDefault();
    const { patient_id, doctor_id, appointment_date, appointment_time, status, notes } = this.state;
    try {
      await apiRequest("/appointments", "POST", {
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        status,
        notes,
      });
      this.setState({ message: "Appointment booked successfully!" });
      this.fetchData();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  // Cancel appointment
  handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await apiRequest(`/appointments/${id}`, "DELETE");
      this.setState({ message: "Appointment cancelled!" });
      this.fetchData();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  render() {
    const { appointments, patients, doctors, loading, error, message, patient_id, doctor_id, appointment_date, appointment_time, notes } = this.state;

    return (
      <div className="box">
        <div className="box-header">
          <h2 className="box-title">📅 Appointment Booking</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {/* Book Appointment Form */}
        <form onSubmit={this.handleSubmit} style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <select value={patient_id} onChange={(e) => this.setState({ patient_id: e.target.value })} required>
            <option value="">-- Select Patient --</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>{p.name} (ID #{p.id})</option>
            ))}
          </select>

          <select value={doctor_id} onChange={(e) => this.setState({ doctor_id: e.target.value })} required>
            <option value="">-- Select Doctor --</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
            ))}
          </select>

          <input
            type="date"
            value={appointment_date}
            onChange={(e) => this.setState({ appointment_date: e.target.value })}
            required
          />

          <input
            type="time"
            value={appointment_time}
            onChange={(e) => this.setState({ appointment_time: e.target.value })}
            required
          />

          <input
            type="text"
            placeholder="Notes (Optional)"
            value={notes}
            onChange={(e) => this.setState({ notes: e.target.value })}
          />

          <button type="submit" className="btn">+ Book Appointment</button>
        </form>

        {/* Scheduled Appointments Table */}
        {loading ? (
          <p>Loading appointments...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center" }}>No appointments scheduled.</td>
                  </tr>
                ) : (
                  appointments.map((app) => (
                    <tr key={app.id}>
                      <td>{app.id}</td>
                      <td><strong>{app.patient_name}</strong></td>
                      <td>Dr. {app.doctor_name}</td>
                      <td>{new Date(app.appointment_date).toLocaleDateString()}</td>
                      <td>{app.appointment_time}</td>
                      <td>
                        <span className={`status-badge status-${app.status ? app.status.toLowerCase() : "pending"}`}>
                          {app.status || "Pending"}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => this.handleDelete(app.id)}>
                          Cancel
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }
}

export default Appointments;
