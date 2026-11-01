import React, { Component } from "react";
import { Redirect, withRouter } from "react-router-dom";
import Cookies from "js-cookie";
import { apiRequest } from "../api";

/**
 * Auth Component (NxtWave Style Login & Register Form)
 * ----------------------------------------------------
 * 1. Manages login/register form states and API submission.
 * 2. Stores jwt_token and user_info in Cookies and redirects to '/'.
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
      error: "",
      message: "",
      loading: false,
    };
  }

  // Switch between Sign In and Register tabs
  toggleAuthMode = (isLoginMode) => {
    this.setState({ isLogin: isLoginMode, error: "", message: "", adminSecret: "" });
  };

  // Form submission handler for Login & Registration
  handleSubmit = async (e) => {
    e.preventDefault();
    this.setState({ loading: true, error: "", message: "" });
    const { isLogin, name, email, password, role, adminSecret } = this.state;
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
        const data = await apiRequest("/auth/register", "POST", { name, email, password, role, adminSecret });
        this.setState({
          message: data.message || "Registration successful! Please sign in.",
          isLogin: true,
          password: "",
          adminSecret: "",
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

    const { isLogin, name, email, password, role, adminSecret, error, message, loading } = this.state;

    return (
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="auth-logo-badge">🏥</div>
            <h2>Hospital Portal</h2>
            <p className="auth-subtitle">
              {isLogin ? "Sign in to manage hospital operations" : "Create a staff account to access portal"}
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
              Register Staff
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {message && <div className="alert alert-success">{message}</div>}

          <form onSubmit={this.handleSubmit} className="auth-form">
            {!isLogin && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Dr. John Doe"
                  value={name}
                  onChange={(e) => this.setState({ name: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="staff@hospital.com"
                value={email}
                onChange={(e) => this.setState({ email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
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
                  <label>Hospital Role</label>
                  <select value={role} onChange={(e) => this.setState({ role: e.target.value })}>
                    <option value="receptionist">Receptionist</option>
                    <option value="doctor">Doctor</option>
                    <option value="admin">Administrator (Restricted)</option>
                  </select>
                </div>

                {role === "admin" && (
                  <div
                    className="form-group"
                    style={{
                      background: "rgba(239, 68, 68, 0.08)",
                      border: "1px solid rgba(239, 68, 68, 0.3)",
                      borderRadius: "8px",
                      padding: "12px",
                      marginTop: "10px",
                    }}
                  >
                    <label style={{ color: "#b91c1c", fontWeight: "600", display: "flex", alignItems: "center", gap: "6px" }}>
                      🛡️ Admin Security Passcode <span style={{ color: "red" }}>*</span>
                    </label>
                    <input
                      type="password"
                      placeholder="Enter hospital master passcode"
                      value={adminSecret}
                      onChange={(e) => this.setState({ adminSecret: e.target.value })}
                      required
                    />
                    <small style={{ color: "#7f1d1d", fontSize: "0.78rem", display: "block", marginTop: "6px", lineHeight: "1.3" }}>
                      ⚠️ Administrator registration is restricted.
                    </small>
                    {/*  Passcode: <strong>hospital_admin_secret_2025</strong> */}
                  </div>
                )}
              </>
            )}

            <button type="submit" className="btn btn-block" disabled={loading}>
              {loading ? "Processing..." : isLogin ? "Sign In" : "Register Account"}
            </button>
          </form>
        </div>
      </div>
    );
  }
}

export default withRouter(Auth);
