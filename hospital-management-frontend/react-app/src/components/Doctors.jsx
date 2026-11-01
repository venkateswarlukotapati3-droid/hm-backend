import React, { Component } from "react";
import { apiRequest } from "../api";

/**
 * Doctors Component (NxtWave Style Doctors Directory)
 * ----------------------------------------------------
 * 1. `componentDidMount()` fetches doctor directory from `/doctors`.
 * 2. Form state handles adding new doctor details and fee structures.
 */
class Doctors extends Component {
  constructor(props) {
    super(props);
    this.state = {
      doctors: [],
      loading: true,
      error: "",
      message: "",
      name: "",
      specialization: "",
      qualification: "MBBS",
      experience: "5",
      phone: "",
      email: "",
      consultation_fee: "500",
    };
  }

  // Load doctors on component mount
  componentDidMount() {
    this.fetchDoctors();
  }

  // Fetch doctors list from API
  fetchDoctors = async () => {
    try {
      const data = await apiRequest("/doctors?limit=100", "GET");
      this.setState({ doctors: data, loading: false });
    } catch (err) {
      this.setState({ error: err.message, loading: false });
    }
  };

  // Add new doctor
  handleSubmit = async (e) => {
    e.preventDefault();
    const { name, specialization, qualification, experience, phone, email, consultation_fee } = this.state;
    try {
      await apiRequest("/doctors", "POST", {
        name,
        specialization,
        qualification,
        experience,
        phone,
        email,
        consultation_fee,
      });
      this.setState({
        message: "Doctor added successfully!",
        name: "",
        specialization: "",
        phone: "",
        email: "",
      });
      this.fetchDoctors();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  // Delete doctor entry
  handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this doctor?")) return;
    try {
      await apiRequest(`/doctors/${id}`, "DELETE");
      this.setState({ message: "Doctor deleted successfully!" });
      this.fetchDoctors();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  render() {
    const { doctors, loading, error, message, name, specialization, qualification, phone, consultation_fee } = this.state;

    return (
      <div className="box">
        <div className="box-header">
          <h2 className="box-title">🩺 Doctor Directory</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {/* Add Doctor Form */}
        <form onSubmit={this.handleSubmit} style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Doctor Name"
            value={name}
            onChange={(e) => this.setState({ name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Specialization (e.g. Cardiology)"
            value={specialization}
            onChange={(e) => this.setState({ specialization: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Qualification"
            value={qualification}
            onChange={(e) => this.setState({ qualification: e.target.value })}
          />
          <input
            type="number"
            placeholder="Fee (₹)"
            style={{ width: "90px" }}
            value={consultation_fee}
            onChange={(e) => this.setState({ consultation_fee: e.target.value })}
          />
          <input
            type="text"
            placeholder="Phone"
            value={phone}
            onChange={(e) => this.setState({ phone: e.target.value })}
          />
          <button type="submit" className="btn">+ Add Doctor</button>
        </form>

        {/* Doctor List Table */}
        {loading ? (
          <p>Loading doctors...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Specialization</th>
                  <th>Qualification</th>
                  <th>Fee (₹)</th>
                  <th>Phone</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center" }}>No doctors found.</td>
                  </tr>
                ) : (
                  doctors.map((doc) => (
                    <tr key={doc.id}>
                      <td>{doc.id}</td>
                      <td><strong>Dr. {doc.name}</strong></td>
                      <td><span className="status-badge status-completed">{doc.specialization}</span></td>
                      <td>{doc.qualification}</td>
                      <td>₹{doc.consultation_fee}</td>
                      <td>{doc.phone || "-"}</td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => this.handleDelete(doc.id)}>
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

export default Doctors;
