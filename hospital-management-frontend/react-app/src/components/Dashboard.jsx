import React, { Component } from "react";
import Cookies from "js-cookie";
import { apiRequest } from "../api";

/**
 * Dashboard Component (NxtWave Style Home Component)
 * --------------------------------------------------
 * 1. `componentDidMount()` fetches hospital overview stats and recent appointments.
 * 2. Renders metric summary cards and recent activity tables.
 */
class Dashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      stats: null,
      recentAppointments: [],
      loading: true,
      error: "",
    };
  }

  // Load dashboard data on mount
  componentDidMount() {
    this.fetchDashboardData();
  }

  // Fetch metrics and recent appointments
  fetchDashboardData = async () => {
    this.setState({ loading: true, error: "" });
    try {
      let stats = null;
      let recentAppointments = [];

      try {
        stats = await apiRequest("/dashboard", "GET");
      } catch (e) {
        console.log("Stats fetch note:", e.message);
      }

      try {
        recentAppointments = await apiRequest("/dashboard/recent", "GET");
      } catch (e) {
        console.log("Recent appointments fetch note:", e.message);
      }

      this.setState({
        stats,
        recentAppointments: Array.isArray(recentAppointments) ? recentAppointments : [],
        loading: false,
      });
    } catch (err) {
      this.setState({ error: err.message, loading: false });
    }
  };

  render() {
    const { stats, recentAppointments, loading, error } = this.state;
    const user = JSON.parse(Cookies.get("user_info") || "null");

    return (
      <div className="box">
        {user && (
          <div
            style={{
              background: "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)",
              color: "#ffffff",
              padding: "16px 20px",
              borderRadius: "8px",
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px",
              boxShadow: "0 2px 8px rgba(30, 58, 138, 0.15)",
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: "1.4rem", fontWeight: "700" }}>
                🏥 {user.hospital_name || "Hospital Management Portal"}
              </h2>
              <p style={{ margin: "4px 0 0 0", opacity: 0.9, fontSize: "0.9rem" }}>
                Welcome, <strong>{user.name}</strong> ({user.role})
                {user.hospital_address && ` • 📍 ${user.hospital_address}`}
              </p>
            </div>
            {user.hospital_code && (
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.18)",
                  padding: "8px 14px",
                  borderRadius: "6px",
                  border: "1px solid rgba(255, 255, 255, 0.35)",
                  textAlign: "right",
                }}
              >
                <div style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.5px", opacity: 0.85 }}>
                  Organization Code
                </div>
                <div style={{ fontSize: "1.1rem", fontWeight: "700", letterSpacing: "1px" }}>
                  {user.hospital_code}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="box-header">
          <h2 className="box-title">📊 Operations Overview</h2>
          <button className="btn btn-sm btn-secondary" onClick={this.fetchDashboardData}>
            🔄 Refresh
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p>Loading hospital statistics...</p>
        ) : (
          <>
            {/* KPI Cards */}
            {stats && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "15px", marginBottom: "25px" }}>
                <div style={{ background: "#eff6ff", padding: "15px", borderRadius: "8px", border: "1px solid #bfdbfe" }}>
                  <h4 style={{ margin: 0, color: "#1e40af" }}>👥 Total Patients</h4>
                  <h2 style={{ margin: "5px 0", color: "#1d4ed8" }}>{stats.totalPatients || 0}</h2>
                </div>
                <div style={{ background: "#f0fdf4", padding: "15px", borderRadius: "8px", border: "1px solid #bbf7d0" }}>
                  <h4 style={{ margin: 0, color: "#166534" }}>🩺 Total Doctors</h4>
                  <h2 style={{ margin: "5px 0", color: "#15803d" }}>{stats.totalDoctors || 0}</h2>
                </div>
                <div style={{ background: "#fefce8", padding: "15px", borderRadius: "8px", border: "1px solid #fef08a" }}>
                  <h4 style={{ margin: 0, color: "#854d0e" }}>📅 Total Appointments</h4>
                  <h2 style={{ margin: "5px 0", color: "#a16207" }}>{stats.totalAppointments || 0}</h2>
                </div>
                <div style={{ background: "#faf5ff", padding: "15px", borderRadius: "8px", border: "1px solid #e9d5ff" }}>
                  <h4 style={{ margin: 0, color: "#6b21a8" }}>💳 Total Revenue (Paid)</h4>
                  <h2 style={{ margin: "5px 0", color: "#7e22ce" }}>₹{stats.totalRevenue || 0}</h2>
                </div>
              </div>
            )}

            {/* Recent Activity Table */}
            <h3>Recent Appointments</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>No recent appointments.</td>
                    </tr>
                  ) : (
                    recentAppointments.map((app) => (
                      <tr key={app.id}>
                        <td>{app.id}</td>
                        <td><strong>{app.patient_name}</strong></td>
                        <td>Dr. {app.doctor_name}</td>
                        <td>{new Date(app.appointment_date).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge status-${app.status ? app.status.toLowerCase() : "pending"}`}>
                            {app.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    );
  }
}

export default Dashboard;
