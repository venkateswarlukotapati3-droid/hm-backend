import React, { Component } from "react";
import Cookies from "js-cookie";
import { apiRequest, API_ORIGIN } from "../api";

/**
 * MedicalRecords Component
 * -----------------------------------------------------------
 * Features:
 * 1. Restricts operations based on user role (Doctor & Admin can add/email).
 * 2. Allows Doctors to upload custom PDF files OR auto-generates official Hospital PDF.
 * 3. Sends Medical Record & Prescription PDF directly to patient email.
 * 4. In-table preview and download for PDF records.
 */
class MedicalRecords extends Component {
  constructor(props) {
    super(props);
    this.state = {
      records: [],
      patients: [],
      doctors: [],
      loading: true,
      submitting: false,
      sendingEmailId: null,
      error: "",
      message: "",
      emailPreviewUrl: null,

      // Form State
      patient_id: "",
      doctor_id: "",
      diagnosis: "",
      prescription: "",
      remarks: "",
      send_email: true,
      selectedFile: null,
      showAddForm: false,
    };
    this.fileInputRef = React.createRef();
  }

  componentDidMount() {
    this.fetchData();
  }

  // Fetch records, patients, and doctors
  fetchData = async () => {
    try {
      this.setState({ loading: true, error: "" });
      const records = await apiRequest("/medical-records", "GET");
      const patients = await apiRequest("/patients", "GET");
      const doctors = await apiRequest("/doctors?limit=100", "GET");

      const currentUser = JSON.parse(Cookies.get("user_info") || "{}");
      // Preselect doctor if current logged-in user is a doctor
      let defaultDocId = "";
      if (currentUser.role === "doctor" && doctors.length > 0) {
        const matched = doctors.find(
          (d) =>
            d.email?.toLowerCase() === currentUser.email?.toLowerCase() ||
            d.name?.toLowerCase().includes(currentUser.name?.toLowerCase())
        );
        if (matched) defaultDocId = matched.id;
      }

      this.setState({
        records,
        patients,
        doctors,
        doctor_id: defaultDocId || (doctors[0]?.id || ""),
        loading: false,
      });
    } catch (err) {
      this.setState({
        error: err.message || "Failed to load medical records data.",
        loading: false,
      });
    }
  };

  handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        alert("Please select a valid PDF document (.pdf).");
        e.target.value = null;
        return;
      }
      this.setState({ selectedFile: file });
    } else {
      this.setState({ selectedFile: null });
    }
  };

  // Submit medical record with optional PDF upload and email dispatch
  handleSubmit = async (e) => {
    e.preventDefault();
    const {
      patient_id,
      doctor_id,
      diagnosis,
      prescription,
      remarks,
      send_email,
      selectedFile,
    } = this.state;

    this.setState({ submitting: true, error: "", message: "", emailPreviewUrl: null });

    try {
      // Use FormData to support file upload
      const formData = new FormData();
      formData.append("patient_id", patient_id);
      formData.append("doctor_id", doctor_id);
      formData.append("diagnosis", diagnosis);
      formData.append("prescription", prescription);
      formData.append("remarks", remarks || "");
      formData.append("send_email", send_email ? "true" : "false");

      if (selectedFile) {
        formData.append("pdf", selectedFile);
      }

      const response = await apiRequest("/medical-records", "POST", formData);

      this.setState({
        message: `Medical record created successfully! ${
          send_email ? "Email dispatch processed." : ""
        }`,
        emailPreviewUrl: response.email_preview || null,
        diagnosis: "",
        prescription: "",
        remarks: "",
        selectedFile: null,
        showAddForm: false,
        submitting: false,
      });

      if (this.fileInputRef.current) {
        this.fileInputRef.current.value = "";
      }

      this.fetchData();
    } catch (err) {
      this.setState({
        error: err.message || "Failed to add medical record.",
        submitting: false,
      });
    }
  };

  // Trigger sending PDF to patient email for an existing record
  handleSendEmail = async (id, patientEmail) => {
    if (!patientEmail || !patientEmail.includes("@")) {
      alert("This patient does not have a registered email address.");
      return;
    }

    this.setState({ sendingEmailId: id, error: "", message: "", emailPreviewUrl: null });

    try {
      const response = await apiRequest(`/medical-records/${id}/send-email`, "POST");
      this.setState({
        message: response.message || `PDF report emailed to ${patientEmail}!`,
        emailPreviewUrl: response.previewUrl || null,
        sendingEmailId: null,
      });
      this.fetchData();
    } catch (err) {
      this.setState({
        error: err.message || "Failed to send email.",
        sendingEmailId: null,
      });
    }
  };

  // Delete medical record
  handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this medical record?")) return;
    try {
      await apiRequest(`/medical-records/${id}`, "DELETE");
      this.setState({ message: "Medical record deleted successfully!" });
      this.fetchData();
    } catch (err) {
      this.setState({ error: err.message || "Failed to delete record." });
    }
  };

  render() {
    const {
      records,
      patients,
      doctors,
      loading,
      submitting,
      sendingEmailId,
      error,
      message,
      emailPreviewUrl,
      patient_id,
      doctor_id,
      diagnosis,
      prescription,
      remarks,
      send_email,
      selectedFile,
      showAddForm,
    } = this.state;

    const currentUser = JSON.parse(Cookies.get("user_info") || "{}");
    const canManageRecords = currentUser.role === "doctor" || currentUser.role === "admin";
    const selectedPatient = patients.find((p) => String(p.id) === String(patient_id));

    return (
      <div className="box">
        {/* Header Bar */}
        <div className="box-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h2 className="box-title">📋 Clinical Medical Records & Prescriptions</h2>
            <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "4px" }}>
              Diagnostic summaries, digital PDF prescriptions, and automated patient email delivery
            </p>
          </div>

          {canManageRecords && (
            <button
              className="btn btn-primary"
              onClick={() => this.setState({ showAddForm: !showAddForm })}
              style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
            >
              {showAddForm ? "✕ Close Form" : "+ Create Medical Record"}
            </button>
          )}
        </div>

        {/* Feedback Alerts */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: "16px" }}>
            ⚠️ {error}
          </div>
        )}
        {message && (
          <div className="alert alert-success" style={{ marginBottom: "16px" }}>
            ✅ {message}
            {emailPreviewUrl && (
              <div style={{ marginTop: "8px" }}>
                <a
                  href={emailPreviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#0f766e", fontWeight: "bold", textDecoration: "underline" }}
                >
                  🔗 View Ethereal Email Delivery Preview ↗
                </a>
              </div>
            )}
          </div>
        )}

        {/* Create Medical Record Form Modal/Card */}
        {showAddForm && canManageRecords && (
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "16px",
              padding: "24px",
              marginBottom: "24px",
              boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)",
            }}
          >
            <h3 style={{ marginBottom: "16px", color: "#0f172a", fontSize: "1.1rem", display: "flex", alignItems: "center", gap: "8px" }}>
              ✍️ New Clinical Diagnosis & Prescription
            </h3>

            <form onSubmit={this.handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginBottom: "16px" }}>
                {/* Patient Selector */}
                <div className="form-group">
                  <label style={{ fontWeight: "600", fontSize: "0.85rem", marginBottom: "6px", display: "block" }}>
                    Select Patient <span style={{ color: "red" }}>*</span>
                  </label>
                  <select
                    value={patient_id}
                    onChange={(e) => this.setState({ patient_id: e.target.value })}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (ID #{p.id}) {p.email ? `• ${p.email}` : "• [No Email]"}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Attending Doctor */}
                <div className="form-group">
                  <label style={{ fontWeight: "600", fontSize: "0.85rem", marginBottom: "6px", display: "block" }}>
                    Attending Doctor <span style={{ color: "red" }}>*</span>
                  </label>
                  <select
                    value={doctor_id}
                    onChange={(e) => this.setState({ doctor_id: e.target.value })}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                  >
                    <option value="">-- Choose Doctor --</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        Dr. {d.name} ({d.specialization})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Diagnosis and Prescription */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginBottom: "16px" }}>
                <div className="form-group">
                  <label style={{ fontWeight: "600", fontSize: "0.85rem", marginBottom: "6px", display: "block" }}>
                    Clinical Diagnosis <span style={{ color: "red" }}>*</span>
                  </label>
                  <textarea
                    rows="3"
                    placeholder="Enter patient diagnosis, symptoms, and clinical findings..."
                    value={diagnosis}
                    onChange={(e) => this.setState({ diagnosis: e.target.value })}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", resize: "vertical" }}
                  />
                </div>

                <div className="form-group">
                  <label style={{ fontWeight: "600", fontSize: "0.85rem", marginBottom: "6px", display: "block" }}>
                    Rx Prescription & Directives <span style={{ color: "red" }}>*</span>
                  </label>
                  <textarea
                    rows="3"
                    placeholder="e.g. Paracetamol 500mg 1 tab TDS after food x 5 days..."
                    value={prescription}
                    onChange={(e) => this.setState({ prescription: e.target.value })}
                    required
                    style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1", resize: "vertical" }}
                  />
                </div>
              </div>

              {/* Remarks */}
              <div className="form-group" style={{ marginBottom: "16px" }}>
                <label style={{ fontWeight: "600", fontSize: "0.85rem", marginBottom: "6px", display: "block" }}>
                  Clinical Remarks / Follow-up Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Follow up in 7 days. Maintain low sodium diet."
                  value={remarks}
                  onChange={(e) => this.setState({ remarks: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                />
              </div>

              {/* PDF Document Attachment Section */}
              <div
                style={{
                  background: "#f8fafc",
                  border: "1px dashed #94a3b8",
                  borderRadius: "12px",
                  padding: "16px",
                  marginBottom: "16px",
                }}
              >
                <label style={{ fontWeight: "600", color: "#1e293b", fontSize: "0.9rem", display: "block", marginBottom: "4px" }}>
                  📄 Attach Medical Report in PDF Format (Optional)
                </label>
                <p style={{ color: "#64748b", fontSize: "0.8rem", marginBottom: "10px" }}>
                  Attach a diagnostic scan, test report, or custom prescription PDF. 
                  <strong style={{ color: "#0f766e" }}> If left empty, an official Hospital PDF report will be automatically generated.</strong>
                </p>
                <input
                  ref={this.fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={this.handleFileChange}
                  style={{ display: "block", fontSize: "0.85rem" }}
                />
                {selectedFile && (
                  <div style={{ marginTop: "6px", fontSize: "0.82rem", color: "#0f766e", fontWeight: "600" }}>
                    ✓ Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </div>
                )}
              </div>

              {/* Patient Email Checkbox */}
              <div
                style={{
                  background: "rgba(15, 118, 110, 0.05)",
                  border: "1px solid rgba(15, 118, 110, 0.2)",
                  borderRadius: "10px",
                  padding: "14px",
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <input
                  type="checkbox"
                  id="send_email_check"
                  checked={send_email}
                  onChange={(e) => this.setState({ send_email: e.target.checked })}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <label htmlFor="send_email_check" style={{ cursor: "pointer", fontSize: "0.9rem", color: "#0f172a" }}>
                  <strong>✉️ Send PDF Medical Record directly to Patient's Email</strong>
                  {selectedPatient && (
                    <span style={{ display: "block", fontSize: "0.8rem", color: selectedPatient.email ? "#0f766e" : "#b91c1c", marginTop: "2px" }}>
                      {selectedPatient.email
                        ? `Target inbox: ${selectedPatient.email}`
                        : "⚠️ Selected patient does not have an email address on file. Please update the patient profile first."}
                    </span>
                  )}
                </label>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => this.setState({ showAddForm: false })}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Processing & Generating PDF..." : "✓ Save & Dispatch Medical Record"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Medical Records Table */}
        {loading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>
            <p>Loading medical records and clinical archives...</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Ref #</th>
                  <th>Patient</th>
                  <th>Attending Doctor</th>
                  <th>Diagnosis</th>
                  <th>Prescription (Rx)</th>
                  <th>PDF Document</th>
                  <th>Email Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: "center", padding: "32px", color: "#64748b" }}>
                      No medical records registered yet. Click <strong>"+ Create Medical Record"</strong> to add one.
                    </td>
                  </tr>
                ) : (
                  records.map((r) => {
                    const pdfHref = r.pdf_file
                      ? `${API_ORIGIN}/uploads/medical_records/${r.pdf_file}`
                      : `${API_ORIGIN}/api/medical-records/${r.id}/pdf`;

                    const isSent = r.email_status && r.email_status.toLowerCase().includes("sent");
                    const isFailed = r.email_status && r.email_status.toLowerCase().includes("fail");

                    return (
                      <tr key={r.id}>
                        <td>
                          <strong>#MR-{String(r.id).padStart(4, "0")}</strong>
                          <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                            {new Date(r.created_at || Date.now()).toLocaleDateString()}
                          </div>
                        </td>
                        <td>
                          <strong>{r.patient_name}</strong>
                          <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                            {r.patient_email || "No email registered"}
                          </div>
                        </td>
                        <td>
                          <div>Dr. {r.doctor_name}</div>
                          <span className="role-badge" style={{ fontSize: "0.68rem" }}>
                            {r.specialization || "General"}
                          </span>
                        </td>
                        <td style={{ maxWidth: "180px", wordBreak: "break-word" }}>
                          {r.diagnosis}
                        </td>
                        <td style={{ maxWidth: "200px", wordBreak: "break-word" }}>
                          <span style={{ color: "#0f766e", fontWeight: "600" }}>Rx:</span> {r.prescription}
                        </td>
                        <td>
                          {/* PDF View / Download Action */}
                          <a
                            href={pdfHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm"
                            style={{
                              background: "#0284c7",
                              color: "#ffffff",
                              borderColor: "#0284c7",
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              fontSize: "0.78rem",
                              padding: "4px 10px",
                            }}
                          >
                            📄 View PDF
                          </a>
                        </td>
                        <td>
                          {/* Email Status Indicator */}
                          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "3px 8px",
                                borderRadius: "6px",
                                fontSize: "0.75rem",
                                fontWeight: "700",
                                textAlign: "center",
                                background: isSent ? "#dcfce7" : isFailed ? "#fee2e2" : "#f1f5f9",
                                color: isSent ? "#15803d" : isFailed ? "#b91c1c" : "#475569",
                              }}
                            >
                              {isSent ? "🟢 Sent" : isFailed ? "🔴 Failed" : "🟡 Not Sent"}
                            </span>

                            {canManageRecords && (
                              <button
                                className="btn btn-sm"
                                onClick={() => this.handleSendEmail(r.id, r.patient_email)}
                                disabled={sendingEmailId === r.id}
                                style={{
                                  fontSize: "0.72rem",
                                  padding: "3px 6px",
                                  background: "#f8fafc",
                                  color: "#0f172a",
                                  border: "1px solid #cbd5e1",
                                }}
                              >
                                {sendingEmailId === r.id ? "Sending..." : "✉️ Send Email"}
                              </button>
                            )}
                          </div>
                        </td>
                        <td>
                          {/* Admin Delete Action */}
                          {currentUser.role === "admin" && (
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => this.handleDelete(r.id)}
                              style={{ fontSize: "0.75rem", padding: "4px 8px" }}
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }
}

export default MedicalRecords;
