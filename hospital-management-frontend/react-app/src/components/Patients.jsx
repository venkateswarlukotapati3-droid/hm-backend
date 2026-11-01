import React, { Component } from "react";
import { apiRequest } from "../api";

/**
 * Patients Component (NxtWave Style Patients Feature)
 * ----------------------------------------------------
 * 1. `componentDidMount()` fetches patient list from `/patients`.
 * 2. Manages patient registration form and deletion actions.
 */
class Patients extends Component {
  constructor(props) {
    super(props);
    this.state = {
      patients: [],
      loading: true,
      error: "",
      message: "",
      name: "",
      age: "",
      gender: "Male",
      phone: "",
      email: "",
      blood_group: "A+",
      address: "",
    };
  }

  // Lifecycle method: runs automatically when component mounts
  componentDidMount() {
    this.fetchPatients();
  }

  // Fetch patient list from backend
  fetchPatients = async () => {
    try {
      const data = await apiRequest("/patients", "GET");
      this.setState({ patients: data, loading: false });
    } catch (err) {
      this.setState({ error: err.message, loading: false });
    }
  };

  // Add a new patient
  handleSubmit = async (e) => {
    e.preventDefault();
    const { name, age, gender, phone, email, blood_group, address } = this.state;
    try {
      await apiRequest("/patients", "POST", { name, age, gender, phone, email, blood_group, address });
      this.setState({
        message: "Patient added successfully!",
        name: "",
        age: "",
        phone: "",
        email: "",
        address: "",
      });
      this.fetchPatients();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  // Delete a patient
  handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;
    try {
      await apiRequest(`/patients/${id}`, "DELETE");
      this.setState({ message: "Patient deleted successfully!" });
      this.fetchPatients();
    } catch (err) {
      this.setState({ error: err.message });
    }
  };

  render() {
    const { patients, loading, error, message, name, age, gender, phone, email, blood_group } = this.state;

    return (
      <div className="box">
        <div className="box-header">
          <h2 className="box-title">👥 Patient Management</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {/* Add Patient Form */}
        <form onSubmit={this.handleSubmit} style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => this.setState({ name: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Age"
            style={{ width: "80px" }}
            value={age}
            onChange={(e) => this.setState({ age: e.target.value })}
            required
          />
          <select value={gender} onChange={(e) => this.setState({ gender: e.target.value })}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => this.setState({ phone: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => this.setState({ email: e.target.value })}
          />
          <select value={blood_group} onChange={(e) => this.setState({ blood_group: e.target.value })}>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
          </select>
          <button type="submit" className="btn">+ Add Patient</button>
        </form>

        {/* Patient Table */}
        {loading ? (
          <p>Loading patients...</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center" }}>No patients found.</td>
                  </tr>
                ) : (
                  patients.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td><strong>{p.name}</strong></td>
                      <td>{p.age}</td>
                      <td>{p.gender}</td>
                      <td>{p.phone}</td>
                      <td><span className="status-badge status-approved">{p.blood_group}</span></td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => this.handleDelete(p.id)}>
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

export default Patients;
