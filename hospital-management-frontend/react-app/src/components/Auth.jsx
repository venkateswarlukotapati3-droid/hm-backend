import React, { Component } from "react";
import { Redirect, withRouter } from "react-router-dom";
import Cookies from "js-cookie";
import { apiRequest } from "../api";

/**
 * Auth Component (Multi-Tenant Login & Registration)
 * ----------------------------------------------------
 * 1. Allows new Admins to register and create a new Hospital / Organization.
 * 2. Allows Doctors and Receptionists to join via their Hospital Code.
 * 3. Scopes user session to their respective hospital.
 */
class Auth extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isLogin: true,
      name: "",
      email: "",
      password: "",
      role: "receptionist",
      adminSecret: "",
      hospitalName: "",
      hospitalAddress: "",
      hospitalPhone: "",
      hospitalCode: "",
      createdHospitalCode: "",
      error: "",
      message: "",
      loading: false,
    };
  }

  // Switch between Sign In and Register tabs
  toggleAuthMode = (isLoginMode) => {
    this.setState({
      isLogin: isLoginMode,
      error: "",
      message: "",
      adminSecret: "",
      createdHospitalCode: "",
    });
  };

  // Form submission handler for Login & Registration
  handleSubmit = async (e) => {
    e.preventDefault();
    this.setState({ loading: true, error: "", message: "", createdHospitalCode: "" });
    const {
      isLogin,
      name,
      email,
      password,
      role,
      adminSecret,
      hospitalName,
      hospitalAddress,
      hospitalPhone,
      hospitalCode,
    } = this.state;
    const { history, onLoginSuccess } = this.props;

    try {
      if (isLogin) {
        // Login Request
        const data = await apiRequest("/auth/login", "POST", { email, password });
        Cookies.set("jwt_token", data.token, { expires: 30 });
        Cookies.set("user_info", JSON.stringify(data.user), { expires: 30 });
        if (onLoginSuccess) {
          onLoginSuccess(data);
        }
        history.replace("/");
      } else {
        // Register Request
        const payload = {
          name,
          email,
          password,
          role,
        };

        if (role === "admin") {
          payload.adminSecret = adminSecret;
          payload.hospitalName = hospitalName;
          payload.hospitalAddress = hospitalAddress;
          payload.hospitalPhone = hospitalPhone;
        } else {
          payload.hospitalCode = hospitalCode;
        }

        const data = await apiRequest("/auth/register", "POST", payload);

        this.setState({
          message: data.message || "Registration successful! Please sign in.",
          createdHospitalCode: data.hospitalCode || "",
          isLogin: true,
          password: "",
          adminSecret: "",
          hospitalName: "",
          hospitalAddress: "",
          hospitalPhone: "",
          hospitalCode: "",
          loading: false,
        });
      }
    } catch (err) {
      this.setState({ error: err.message || "An error occurred.", loading: false });
    }
  };

  render() {
    const jwtToken = Cookies.get("jwt_token");
    if (jwtToken !== undefined) {
      return <Redirect to="/" />;
    }

    const {
      isLogin,
      name,
      email,
      password,
      role,
      adminSecret,
      hospitalName,
      hospitalAddress,
      hospitalPhone,
      hospitalCode,
      createdHospitalCode,
      error,
      message,
      loading,
    } = this.state;

    return (
      <div className="auth-wrapper">
        <div className="auth-card" style={{ maxWidth: !isLogin && role === "admin" ? "540px" : "460px" }}>
          <div className="auth-brand">
            <div className="auth-logo-badge">🏥</div>
            <h2>Hospital Portal</h2>
            <p className="auth-subtitle">
              {isLogin
                ? "Sign in to access your hospital's operations"
                : "Create a new hospital or join an existing organization"}
            </p>
          </div>

          <div className="auth-toggle-bar">
            <button
              type="button"
              className={`auth-tab-btn ${isLogin ? "active" : ""}`}
              onClick={() => this.toggleAuthMode(true)}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab-btn ${!isLogin ? "active" : ""}`}
              onClick={() => this.toggleAuthMode(false)}
            >
              Register
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {message && (
            <div className="alert alert-success">
              {message}
              {createdHospitalCode && (
                <div style={{ marginTop: "8px", fontWeight: "bold" }}>
                  🔑 Your Organization Code: <span style={{ background: "#dcfce7", padding: "2px 8px", borderRadius: "4px" }}>{createdHospitalCode}</span>
                  <div style={{ fontSize: "0.82rem", fontWeight: "normal", color: "#166534", marginTop: "4px" }}>
                    Share this code with your Doctors and Receptionists to let them join your hospital.
                  </div>
                </div>
              )}
            </div>
          )}

          <form onSubmit={this.handleSubmit} className="auth-form">
            {!isLogin && (
              <div className="form-group">
                <label>Full Name <span style={{ color: "red" }}>*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Dr. John Doe or Admin Smith"
                  value={name}
                  onChange={(e) => this.setState({ name: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address <span style={{ color: "red" }}>*</span></label>
              <input
                type="email"
                placeholder="user@hospital.com"
                value={email}
                onChange={(e) => this.setState({ email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Password <span style={{ color: "red" }}>*</span></label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => this.setState({ password: e.target.value })}
                required
              />
            </div>

            {!isLogin && (
              <>
                <div className="form-group">
                  <label>Portal Role <span style={{ color: "red" }}>*</span></label>
                  <select value={role} onChange={(e) => this.setState({ role: e.target.value })}>
                    <option value="receptionist">Receptionist (Join Hospital)</option>
                    <option value="doctor">Doctor (Join Hospital)</option>
                    <option value="admin">Administrator (Create New Hospital)</option>
                  </select>
                </div>

                {/* Non-Admin: Join via Hospital Code */}
                {role !== "admin" && (
                  <div
                    className="form-group"
                    style={{
                      background: "rgba(59, 130, 246, 0.06)",
                      border: "1px solid rgba(59, 130, 246, 0.25)",
                      borderRadius: "8px",
                      padding: "12px",
                      marginTop: "10px",
                    }}
                  >
                    <label style={{ color: "#1d4ed8", fontWeight: "600" }}>
                      🏥 Hospital Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CITY-HOSP-001 or HOSP-1234"
                      value={hospitalCode}
                      onChange={(e) => this.setState({ hospitalCode: e.target.value.toUpperCase() })}
                    />
                    <small style={{ color: "#1e40af", fontSize: "0.78rem", display: "block", marginTop: "4px" }}>
                      ℹ️ Enter the Hospital Code provided by your administrator. (Leave blank to connect to Default Hospital).
                    </small>
                  </div>
                )}

                {/* Admin: Create New Hospital Details */}
                {role === "admin" && (
                  <div
                    style={{
                      background: "rgba(16, 185, 129, 0.06)",
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                      borderRadius: "8px",
                      padding: "14px",
                      marginTop: "10px",
                    }}
                  >
                    <h4 style={{ margin: "0 0 10px 0", color: "#065f46", display: "flex", alignItems: "center", gap: "6px" }}>
                      🏥 Hospital / Organization Setup
                    </h4>
                    <div className="form-group" style={{ marginBottom: "10px" }}>
                      <label style={{ color: "#047857" }}>
                        Hospital / Clinic Name <span style={{ color: "red" }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. St. Jude Memorial Hospital"
                        value={hospitalName}
                        onChange={(e) => this.setState({ hospitalName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: "10px" }}>
                      <label style={{ color: "#047857" }}>Hospital Address</label>
                      <input
                        type="text"
                        placeholder="e.g. 123 Healthcare Ave, Metropolis"
                        value={hospitalAddress}
                        onChange={(e) => this.setState({ hospitalAddress: e.target.value })}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: "10px" }}>
                      <label style={{ color: "#047857" }}>Hospital Phone</label>
                      <input
                        type="tel"
                        placeholder="e.g. 9876543210"
                        value={hospitalPhone}
                        onChange={(e) => this.setState({ hospitalPhone: e.target.value })}
                      />
                    </div>

                    <div
                      style={{
                        background: "rgba(239, 68, 68, 0.08)",
                        border: "1px solid rgba(239, 68, 68, 0.3)",
                        borderRadius: "6px",
                        padding: "10px",
                        marginTop: "10px",
                      }}
                    >
                      <label style={{ color: "#b91c1c", fontWeight: "600", display: "flex", alignItems: "center", gap: "6px" }}>
                        🛡️ Admin Security Passcode <span style={{ color: "red" }}>*</span>
                      </label>
                      <input
                        type="password"
                        placeholder="Enter admin master passcode"
                        value={adminSecret}
                        onChange={(e) => this.setState({ adminSecret: e.target.value })}
                        required
                      />
                      <small style={{ color: "#7f1d1d", fontSize: "0.78rem", display: "block", marginTop: "4px" }}>
                        ⚠️ Passcode: <strong>hospital_admin_secret_2025</strong>
                      </small>
                    </div>
                  </div>
                )}
              </>
            )}

            <button type="submit" className="btn btn-block" disabled={loading} style={{ marginTop: "15px" }}>
              {loading ? "Processing..." : isLogin ? "Sign In" : role === "admin" ? "Create Hospital & Register Admin" : "Register Staff Account"}
            </button>
          </form>
        </div>
      </div>
    );
  }
}

export default withRouter(Auth);
