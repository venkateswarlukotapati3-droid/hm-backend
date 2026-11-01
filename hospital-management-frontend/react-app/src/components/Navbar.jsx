import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom";
import Cookies from "js-cookie";

/**
 * Navbar Component (NxtWave Style Header Component)
 * --------------------------------------------------
 * 1. Renders navigation links using Link and withRouter.
 * 2. Manages Logout action by removing cookies and calling history.replace('/login').
 */
class Navbar extends Component {
  onClickLogout = () => {
    const { history } = this.props;
    Cookies.remove("jwt_token");
    Cookies.remove("user_info");
    history.replace("/login");
  };

  render() {
    const { location } = this.props;
    const path = location ? location.pathname : "/";
    const jwtToken = Cookies.get("jwt_token");
    const user = JSON.parse(Cookies.get("user_info") || "null");

    if (jwtToken === undefined || path === "/login") {
      return null;
    }

    return (
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>🏥 Hospital Portal</h1>
          {user && (
            <div className="user-subtext">
              <strong>{user.name}</strong> ({user.email}){" "}
              <span className="role-badge">{user.role}</span>
            </div>
          )}
        </div>

        {/* Navigation Router Links */}
        <div className="nav-links">
          <Link to="/">
            <button className={`nav-btn ${path === "/" ? "active" : ""}`}>
              📊 Dashboard
            </button>
          </Link>
          <Link to="/patients">
            <button className={`nav-btn ${path === "/patients" ? "active" : ""}`}>
              👥 Patients
            </button>
          </Link>
          <Link to="/doctors">
            <button className={`nav-btn ${path === "/doctors" ? "active" : ""}`}>
              🩺 Doctors
            </button>
          </Link>
          <Link to="/appointments">
            <button className={`nav-btn ${path === "/appointments" ? "active" : ""}`}>
              📅 Appointments
            </button>
          </Link>
          <Link to="/bills">
            <button className={`nav-btn ${path === "/bills" ? "active" : ""}`}>
              💳 Bills
            </button>
          </Link>
          <Link to="/records">
            <button className={`nav-btn ${path === "/records" ? "active" : ""}`}>
              📋 Medical Records
            </button>
          </Link>
          <button className="btn btn-danger btn-sm" onClick={this.onClickLogout}>
            Logout
          </button>
        </div>
      </nav>
    );
  }
}

export default withRouter(Navbar);
