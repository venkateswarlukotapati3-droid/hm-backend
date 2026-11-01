import React, { Component } from "react";
import { apiRequest } from "../api";

/**
 * Bills Component (NxtWave Style Billing & Invoice Feature)
 * --------------------------------------------------------
 * 1. Links a Bill to a specific Appointment ID.
 * 2. Computes total fees and manages payment status (Unpaid/Paid).
 */
class Bills extends Component {
  constructor(props) {
    super(props);
    this.state = {
      bills: [],
      appointments: [],
      loading: true,
      error: "",
      message: "",
      appointment_id: "",
      consultation_fee: 500,
      medicine_fee: 0,
      lab_fee: 0,
    };
  }

  // Lifecycle Hook: Load data when component mounts
  componentDidMount() {
    this.fetchData();
  }

  // Fetch bills and appointments for dropdown options
  fetchData = async () => {
    try {
      const bills = await apiRequest("/bills", "GET");
      const appointments = await apiRequest("/appointments", "GET");
      this.setState({ bills, appointments, loading: false });
    } catch (err) {
      this.setState({ error: err.message, loading: false });
    }
  };

  // Submit form to create bill
  handleSubmit = async (e) => {
    e.preventDefault();
    const { appointment_id, consultation_fee, medicine_fee, lab_fee } = this.state;
    try {
      await apiRequest("/bills", "POST", {
        appointment_id,
        consultation_fee,
        medicine_fee,
        lab_fee,
      });
      this.setState({ message: "Bill generated successfully!" });
      this.fetchData();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  // Mark bill as paid
  handlePay = async (id) => {
    try {
      await apiRequest(`/bills/${id}/pay`, "PATCH");
      this.setState({ message: "Bill marked as paid!" });
      this.fetchData();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  // Delete bill
  handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bill?")) return;
    try {
      await apiRequest(`/bills/${id}`, "DELETE");
      this.setState({ message: "Bill deleted successfully!" });
      this.fetchData();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  render() {
    const { bills, appointments, loading, error, message, appointment_id, consultation_fee, medicine_fee, lab_fee } = this.state;

    return (
      <div className="box">
        <div className="box-header">
          <h2 className="box-title">💳 Billing Management</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {/* Generate Bill Form */}
        <form onSubmit={this.handleSubmit} style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <select
            value={appointment_id}
            onChange={(e) => this.setState({ appointment_id: e.target.value })}
            required
          >
            <option value="">-- Select Appointment --</option>
            {appointments.map((app) => (
              <option key={app.id} value={app.id}>
                #{app.id} - {app.patient_name} (Dr. {app.doctor_name})
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Consultation (₹)"
            value={consultation_fee}
            onChange={(e) => this.setState({ consultation_fee: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Medicine (₹)"
            value={medicine_fee}
            onChange={(e) => this.setState({ medicine_fee: e.target.value })}
          />
          <input
            type="number"
            placeholder="Lab (₹)"
            value={lab_fee}
            onChange={(e) => this.setState({ lab_fee: e.target.value })}
          />

          <button type="submit" className="btn">+ Create Bill</button>
        </form>

        {/* Bills Table */}
        {loading ? (
          <p>Loading bills...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Patient Name</th>
                  <th>Doctor Name</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bills.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: "center" }}>No bills found.</td>
                  </tr>
                ) : (
                  bills.map((bill) => (
                    <tr key={bill.id}>
                      <td>{bill.id}</td>
                      <td><strong>{bill.patient_name}</strong></td>
                      <td>{bill.doctor_name}</td>
                      <td><strong>₹{bill.total_amount}</strong></td>
                      <td>
                        <span className={`status-badge status-${bill.payment_status ? bill.payment_status.toLowerCase() : "pending"}`}>
                          {bill.payment_status || "Pending"}
                        </span>
                      </td>
                      <td>
                        {bill.payment_status !== "Paid" && (
                          <button className="btn btn-sm" style={{ backgroundColor: "#e6ffe6", marginRight: "5px" }} onClick={() => this.handlePay(bill.id)}>
                            Mark Paid
                          </button>
                        )}
                        <button className="btn btn-sm btn-danger" onClick={() => this.handleDelete(bill.id)}>
                          Delete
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

export default Bills;
