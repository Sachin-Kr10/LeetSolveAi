import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  MessageSquare,
  Info,
  LogOut,
  Code2,
  Menu,
  X,
  Mail,
  ShieldCheck,
  Send,
  ArrowUpRight,
  FileText,
  History,
  Upload,
} from "lucide-react";
import PdfAiGenerator from "../components/PdfAiGenerator";
import DSA from "../components/DSA/DSA";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Complaint states
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [complaintMessage, setComplaintMessage] = useState("");
  const [complaintError, setComplaintError] = useState("");

  // PDF upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");

  const [uploadedFile, setUploadedFile] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem("pdfAiUploadedFile") || "null"
      );
    } catch {
      return null;
    }
  });

  const [showExamPreparation, setShowExamPreparation] = useState(false);

  // PDF AI history states
  const [historyRecords, setHistoryRecords] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [answerSheet, setAnswerSheet] = useState(null);
  const [answerSheetLoading, setAnswerSheetLoading] = useState(false);
  const [historyActionId, setHistoryActionId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const firstName = user.fullName?.split(" ")[0] || "User";

  const menuItems = [
    { id: "profile", label: "My Profile", icon: UserRound },
    { id: "complaints", label: "Complaints", icon: MessageSquare },
    { id: "about", label: "About Us", icon: Info },
    { id: "pdf-ai", label: "PDF AI", icon: FileText },
    { id: "pdf-history", label: "PDF AI History", icon: History },
    { id: "dsa", label: "DSA Practice", icon: Code2 },
  ];

  // LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // SUBMIT COMPLAINT
  const submitComplaint = async (e) => {
    e.preventDefault();

    setComplaintMessage("");
    setComplaintError("");

    const token = localStorage.getItem("token");

    if (!token) {
      setComplaintError("Please login again to submit your complaint.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        "http://localhost:5003/api/complaints",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            subject,
            description,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit complaint.");
      }

      setComplaintMessage(
        "Your complaint has been submitted successfully!"
      );

      setSubject("");
      setDescription("");
    } catch (error) {
      console.error("Complaint submission error:", error);
      setComplaintError(error.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  // UPLOAD STUDY MATERIAL
  const uploadStudyFile = async (e) => {
    e.preventDefault();

    setUploadMessage("");
    setUploadError("");

    if (!selectedFile) {
      setUploadError("Please select a study file.");
      return;
    }

    const allowedExtensions = [
      ".pdf",
      ".doc",
      ".docx",
      ".ppt",
      ".pptx",
      ".txt",
      ".rtf",
    ];

    const extension = selectedFile.name
      .substring(selectedFile.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setUploadError("Please select a supported study file.");
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setUploadError("File size must not exceed 50 MB.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setUploadError("Please login again before uploading a file.");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("studyFile", selectedFile);

      const response = await fetch(
        "http://localhost:5003/api/pdf-ai/upload",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "File upload failed.");
      }

      setUploadMessage(data.message || "File uploaded successfully!");
      setUploadedFile(data.file);

      sessionStorage.setItem(
        "pdfAiUploadedFile",
        JSON.stringify(data.file)
      );

      // New upload starts from the upload screen
      setShowExamPreparation(false);

      setSelectedFile(null);

      const fileInput = document.getElementById("study-file");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error) {
      console.error("PDF upload error:", error);
      setUploadError(error.message || "Something went wrong.");
    } finally {
      setUploading(false);
    }
  };

  // FETCH PDF AI EXAM HISTORY
  const fetchExamHistory = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setHistoryError("Please login again to view your exam history.");
      return;
    }

    try {
      setHistoryLoading(true);
      setHistoryError("");

      const response = await fetch(
        "http://localhost:5003/api/pdf-ai/history",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load exam history.");
      }

      setHistoryRecords(
        Array.isArray(data.history)
          ? data.history
          : Array.isArray(data.records)
            ? data.records
            : []
      );
    } catch (error) {
      console.error("PDF AI history error:", error);
      setHistoryError(error.message || "Unable to load exam history.");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "pdf-history") {
      fetchExamHistory();
    }
  }, [activeTab]);

  // VIEW ANSWER SHEET
  const viewAnswerSheet = async (record) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setHistoryError("Please login again to view your answer sheet.");
      return;
    }

    try {
      setHistoryActionId(record.id);
      setAnswerSheetLoading(true);
      setHistoryError("");
      setSelectedHistory(record);
      setAnswerSheet(null);

      const response = await fetch(
        `http://localhost:5003/api/pdf-ai/history/${record.id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load answer sheet.");
      }

      setAnswerSheet(
        data.answerSheet || data.history?.answer_sheet || null
      );
    } catch (error) {
      console.error("Answer sheet error:", error);
      setHistoryError(error.message || "Unable to load answer sheet.");
      setSelectedHistory(null);
    } finally {
      setAnswerSheetLoading(false);
      setHistoryActionId(null);
    }
  };

  // DOWNLOAD ORIGINAL PDF
  const downloadOriginalPdf = async (record) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setHistoryError("Please login again to download your PDF.");
      return;
    }

    try {
      setHistoryActionId(record.id);
      setHistoryError("");

      const response = await fetch(
        `http://localhost:5003/api/pdf-ai/history/${record.id}/pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Unable to download PDF.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = record.original_filename || "study-material.pdf";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF download error:", error);
      setHistoryError(error.message || "Unable to download PDF.");
    } finally {
      setHistoryActionId(null);
    }
  };

  // FORMAT DATE
  const formatCompletedAt = (value) => {
    if (!value) return "Date not available";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Date not available"
      : date.toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
  };

  const pageTitle =
    activeTab === "home"
      ? "Dashboard"
      : menuItems.find((item) => item.id === activeTab)?.label;

  // CHANGE TAB
  const changeTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);

    setComplaintMessage("");
    setComplaintError("");
    setUploadMessage("");
    setUploadError("");

    if (tab === "pdf-ai") {
      setShowExamPreparation(false);
    }
  };

  // CLEAR OLD EXAM DATA WHEN A DIFFERENT FILE IS SELECTED
  const clearPdfAiSessionData = () => {
    sessionStorage.removeItem("pdfAiUploadedFile");
    sessionStorage.removeItem("pdfAiQuestions");
    sessionStorage.removeItem("pdfAiAnswers");
    sessionStorage.removeItem("pdfAiResults");

    ["easy", "medium", "hard"].forEach((section) => {
      sessionStorage.removeItem(`pdfAiTimer_${section}`);
      sessionStorage.removeItem(`pdfAiCompleted_${section}`);
    });
  };

  // REMOVE SELECTED FILE
  const removeSelectedFile = () => {
    setSelectedFile(null);
    setUploadMessage("");
    setUploadError("");

    const fileInput = document.getElementById("study-file");

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // HANDLE FILE SELECTION
  const handleStudyFileChange = (e) => {
    const file = e.target.files?.[0];

    // If the file picker is cancelled, keep the current state unchanged.
    if (!file) return;

    setSelectedFile(file);
    setUploadedFile(null);
    setShowExamPreparation(false);
    setUploadMessage("");
    setUploadError("");

    // Do not let the previous PDF or its exam answers be reused.
    clearPdfAiSessionData();
  };

  return (
    <div className="user-dashboard">

      {/* SIDEBAR */}
      <aside className={`user-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="user-brand">
          <div className="brand-icon">
            <Code2 size={23} />
          </div>

          <div className="brand-text">
            <h2>LeetSolve<span>AI</span></h2>
            <p>CODING PLATFORM</p>
          </div>

          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <button
          className={`user-nav-item ${activeTab === "home" ? "active" : ""}`}
          onClick={() => changeTab("home")}
        >
          <Code2 size={19} />
          <span>Dashboard</span>
        </button>

        <div className="sidebar-section-label">ACCOUNT</div>

        <nav className="user-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`user-nav-item ${
                  activeTab === item.id ? "active" : ""
                }`}
                onClick={() => changeTab(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user-info">
            <div className="sidebar-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.fullName || "User"}</strong>
              <span>Registered User</span>
            </div>
          </div>

          <button className="user-logout" onClick={logout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="user-main">

        <header className="user-topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <div className="breadcrumb">
                LEETSOLVEAI / {pageTitle?.toUpperCase()}
              </div>
              <h3>{pageTitle}</h3>
            </div>
          </div>

          <div className="user-top-profile">
            <div className="top-profile-info">
              <strong>{user.fullName || "User"}</strong>
              <span>Student Account</span>
            </div>

            <div className="user-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="dashboard-content">

          {/* DSA PRACTICE */}
          {activeTab === "dsa" && <DSA />}

          {/* HOME */}
          {activeTab === "home" && (
            <>
              <section className="welcome-banner">
                <div className="welcome-content">
                  <span className="welcome-eyebrow">
                    YOUR PERSONAL WORKSPACE
                  </span>

                  <h1>Welcome back, {firstName}!</h1>

                  <p>
                    Manage your account, submit complaints and
                    learn more about the LeetSolveAI platform.
                  </p>
                </div>

                <div className="welcome-decoration">
                  <Code2 size={82} strokeWidth={1.2} />
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <h2>Quick Access</h2>
                  <p>Select a section to get started.</p>
                </div>
              </div>

              <div className="user-home-cards">

                {/* MY PROFILE */}
                <button
                  className="user-home-card"
                  onClick={() => changeTab("profile")}
                >
                  <div className="home-card-top">
                    <div className="home-card-icon profile-card-icon">
                      <UserRound size={25} />
                    </div>
                    <ArrowUpRight size={20} className="card-arrow" />
                  </div>

                  <h2>My Profile</h2>
                  <p>
                    View your personal information and account details.
                  </p>
                  <span className="card-link">
                    View profile <ArrowUpRight size={15} />
                  </span>
                </button>

                {/* COMPLAINTS */}
                <button
                  className="user-home-card"
                  onClick={() => changeTab("complaints")}
                >
                  <div className="home-card-top">
                    <div className="home-card-icon complaint-card-icon">
                      <MessageSquare size={25} />
                    </div>
                    <ArrowUpRight size={20} className="card-arrow" />
                  </div>

                  <h2>Complaints</h2>
                  <p>
                    Share your concerns or report any platform-related issue.
                  </p>
                  <span className="card-link">
                    Submit complaint <ArrowUpRight size={15} />
                  </span>
                </button>

                {/* ABOUT US */}
                <button
                  className="user-home-card"
                  onClick={() => changeTab("about")}
                >
                  <div className="home-card-top">
                    <div className="home-card-icon about-card-icon">
                      <Info size={25} />
                    </div>
                    <ArrowUpRight size={20} className="card-arrow" />
                  </div>

                  <h2>About Us</h2>
                  <p>
                    Learn more about the LeetSolveAI platform and team.
                  </p>
                  <span className="card-link">
                    Learn more <ArrowUpRight size={15} />
                  </span>
                </button>

                {/* PDF AI */}
                <button
                  className="user-home-card"
                  onClick={() => changeTab("pdf-ai")}
                >
                  <div className="home-card-top">
                    <div className="home-card-icon pdf-card-icon">
                      <FileText size={25} />
                    </div>
                    <ArrowUpRight size={20} className="card-arrow" />
                  </div>

                  <h2>PDF AI</h2>
                  <p>
                    Upload study material and generate an assessment.
                  </p>
                  <span className="card-link">
                    Open PDF AI <ArrowUpRight size={15} />
                  </span>
                </button>

                {/* PDF AI HISTORY */}
                <button
                  className="user-home-card"
                  onClick={() => changeTab("pdf-history")}
                >
                  <div className="home-card-top">
                    <div className="home-card-icon history-card-icon">
                      <History size={25} />
                    </div>
                    <ArrowUpRight size={20} className="card-arrow" />
                  </div>

                  <h2>PDF AI History</h2>
                  <p>
                    View your previous exams, marks and answer sheets.
                  </p>
                  <span className="card-link">
                    View history <ArrowUpRight size={15} />
                  </span>
                </button>

                {/* DSA PRACTICE */}
                <button
                  className="user-home-card"
                  onClick={() => changeTab("dsa")}
                >
                  <div className="home-card-top">
                    <div className="home-card-icon dsa-card-icon">
                      <Code2 size={25} />
                    </div>
                    <ArrowUpRight size={20} className="card-arrow" />
                  </div>

                  <h2>DSA Practice</h2>
                  <p>
                    Practice 150 coding questions and track your progress.
                  </p>
                  <span className="card-link">
                    Start practicing <ArrowUpRight size={15} />
                  </span>
                </button>

              </div>
            </>
          )}

          {/* PROFILE */}
          {activeTab === "profile" && (
            <section>
              <div className="page-intro">
                <span className="page-eyebrow">ACCOUNT INFORMATION</span>
                <h1>My Profile</h1>
                <p>View your registered account details.</p>
              </div>

              <div className="profile-card">
                <div className="profile-card-header">
                  <div className="profile-large-avatar">
                    {firstName.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h2>{user.fullName || "User"}</h2>
                    <p>Registered User</p>
                  </div>
                </div>

                <div className="profile-details">
                  <div className="profile-detail">
                    <span>Full Name</span>
                    <strong>{user.fullName || "Not available"}</strong>
                  </div>

                  <div className="profile-detail">
                    <span>Email Address</span>
                    <strong>{user.email || "Not available"}</strong>
                  </div>

                  <div className="profile-detail">
                    <span>Account Type</span>
                    <strong>Student</strong>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* COMPLAINTS */}
          {activeTab === "complaints" && (
            <section>
              <div className="page-intro">
                <span className="page-eyebrow">WE ARE HERE TO HELP</span>
                <h1>Complaints & Support</h1>
                <p>
                  Share your concerns or report an issue with the platform.
                </p>
              </div>

              <div className="complaint-layout">
                <div className="complaint-form-card">
                  <h2>Submit a Complaint</h2>
                  <p>Fill in the details below.</p>

                  {complaintMessage && (
                    <div className="success-message">
                      {complaintMessage}
                    </div>
                  )}

                  {complaintError && (
                    <div className="error-message">
                      {complaintError}
                    </div>
                  )}

                  <form onSubmit={submitComplaint}>
                    <label htmlFor="complaint-subject">Subject</label>
                    <input
                      id="complaint-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Enter complaint subject"
                      required
                    />

                    <label htmlFor="complaint-description">
                      Description
                    </label>
                    <textarea
                      id="complaint-description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your issue..."
                      rows="5"
                      required
                    />

                    <button
                      type="submit"
                      className="submit-complaint"
                      disabled={submitting}
                    >
                      <Send size={17} />
                      {submitting ? "Submitting..." : "Submit Complaint"}
                    </button>
                  </form>
                </div>

                <aside className="complaint-info-card">
                  <div className="complaint-info-icon">
                    <Mail size={25} />
                  </div>
                  <h2>Need Help?</h2>
                  <p>
                    Submit your complaint and our team will review it.
                  </p>
                  <div className="complaint-info-item">
                    <ShieldCheck size={18} />
                    <span>Your information is kept secure.</span>
                  </div>
                </aside>
              </div>
            </section>
          )}

          {/* ABOUT US */}
          {activeTab === "about" && (
            <section>
              <div className="page-intro">
                <span className="page-eyebrow">GET TO KNOW US</span>
                <h1>About LeetSolveAI</h1>
                <p>
                  A platform designed to make learning and problem-solving easier.
                </p>
              </div>

              <div className="about-card">
                <div className="about-logo">
                  <Code2 size={35} />
                </div>

                <h2>LeetSolveAI</h2>
                <p>
                  LeetSolveAI is a learning platform that helps students
                  practice coding, manage study material and improve their
                  problem-solving skills.
                </p>
              </div>
            </section>
          )}

          {/* PDF AI — SEPARATE SCREENS */}
          {activeTab === "pdf-ai" && (
            <section>
              {!showExamPreparation ? (
                <>
                  <div className="page-intro">
                    <span className="page-eyebrow">AI POWERED LEARNING</span>
                    <h1>PDF AI Generator</h1>
                    <p>
                      Upload your study material to prepare an AI-generated examination.
                    </p>
                  </div>

                  <div className="pdf-ai-layout">
                    <div className="pdf-upload-card">
                      <h2>Upload Study Material</h2>
                      <p>
                        Select a PDF or supported document to create your assessment.
                      </p>

                      {uploadMessage && (
                        <div className="success-message">
                          {uploadMessage}
                        </div>
                      )}

                      {uploadError && (
                        <div className="error-message">
                          {uploadError}
                        </div>
                      )}

                      <form onSubmit={uploadStudyFile}>
                        <label htmlFor="study-file">Choose your file</label>

                        <input
                          id="study-file"
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.rtf"
                          onChange={handleStudyFileChange}
                        />

                        {selectedFile && (
                          <div className="selected-file">
                            <FileText size={18} />
                            <span>{selectedFile.name}</span>
                            <button
                              type="button"
                              onClick={removeSelectedFile}
                            >
                              Remove
                            </button>
                          </div>
                        )}

                        <button
                          type="submit"
                          className="submit-complaint"
                          disabled={uploading}
                        >
                          <Upload size={17} />
                          {uploading ? "Uploading..." : "Upload Study Material"}
                        </button>
                      </form>

                      {uploadedFile && (
                        <>
                          <div className="success-message">
                            File uploaded:{" "}
                            {uploadedFile.originalname ||
                              uploadedFile.originalName ||
                              uploadedFile.filename}
                          </div>

                          <button
                            type="button"
                            className="submit-complaint"
                            style={{ width: "100%", marginTop: "15px" }}
                            onClick={() => setShowExamPreparation(true)}
                          >
                            Continue to Exam Preparation →
                          </button>
                        </>
                      )}
                    </div>

                    <aside className="pdf-info-card">
                      <div className="pdf-info-icon">
                        <FileText size={25} />
                      </div>

                      <h2>Generate Your Assessment</h2>
                      <p>
                        Prepare for a structured AI-generated examination.
                      </p>

                      <div className="pdf-feature-list">
                        <div className="pdf-feature">
                          <span className="pdf-feature-number">01</span>
                          <div>
                            <strong>Easy Assessment</strong>
                            <p>10 questions · 1 mark each · 20 min</p>
                          </div>
                        </div>

                        <div className="pdf-feature">
                          <span className="pdf-feature-number">02</span>
                          <div>
                            <strong>Medium Assessment</strong>
                            <p>10 questions · 2 marks each · 25 min</p>
                          </div>
                        </div>

                        <div className="pdf-feature">
                          <span className="pdf-feature-number">03</span>
                          <div>
                            <strong>Hard Assessment</strong>
                            <p>10 questions · 3 marks each · 30 min</p>
                          </div>
                        </div>
                      </div>

                      <div className="pdf-total">
                        <div>
                          <strong>30 Questions</strong>
                          <span>Total assessment</span>
                        </div>

                        <div>
                          <strong>60 Marks</strong>
                          <span>Maximum score</span>
                        </div>
                      </div>

                      <div className="pdf-note">
                        <ShieldCheck size={17} />
                        <span>Supported file size: up to 50 MB</span>
                      </div>
                    </aside>
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="pdf-back-btn"
                    onClick={() => setShowExamPreparation(false)}
                  >
                    ← Back to Upload
                  </button>

                  <PdfAiGenerator uploadedFile={uploadedFile} />
                </>
              )}
            </section>
          )}

          {/* PDF AI HISTORY */}
          {activeTab === "pdf-history" && (
            <section>
              <div className="page-intro">
                <span className="page-eyebrow">YOUR PREVIOUS EXAMS</span>
                <h1>PDF AI History</h1>
                <p>
                  View your uploaded PDFs, exam marks, completion date and answer sheets.
                </p>
              </div>

              {historyError && (
                <p style={{ color: "#dc2626", marginBottom: "16px" }}>
                  {historyError}
                </p>
              )}

              {historyLoading ? (
                <div className="about-card">
                  <p>Loading your exam history...</p>
                </div>
              ) : historyRecords.length === 0 ? (
                <div className="about-card">
                  <div className="about-logo">
                    <History size={35} />
                  </div>
                  <h2>No Exam History Yet</h2>
                  <p>Your completed PDF AI exams will appear here.</p>
                </div>
              ) : (
                <div style={{ display: "grid", gap: "16px" }}>
                  {historyRecords.map((record) => (
                    <article
                      key={record.id}
                      className="about-card"
                      style={{ textAlign: "left", padding: "22px" }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div className="about-logo" style={{ margin: 0 }}>
                          <FileText size={25} />
                        </div>

                        <div style={{ flex: "1 1 220px", minWidth: 0 }}>
                          <h2
                            style={{
                              overflowWrap: "anywhere",
                              marginBottom: "5px",
                            }}
                          >
                            {record.original_filename}
                          </h2>
                          <p style={{ margin: 0 }}>
                            Completed: {formatCompletedAt(record.completed_at)}
                          </p>
                        </div>

                        <strong
                          style={{
                            fontSize: "20px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {record.marks} / {record.total_marks} Marks
                        </strong>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                          marginTop: "18px",
                        }}
                      >
                        <button
                          type="button"
                          className="submit-complaint"
                          style={{ margin: 0 }}
                          disabled={historyActionId === record.id}
                          onClick={() => downloadOriginalPdf(record)}
                        >
                          <FileText size={17} />
                          {historyActionId === record.id
                            ? "Please wait..."
                            : "Download Original PDF"}
                        </button>

                        <button
                          type="button"
                          className="submit-complaint"
                          style={{ margin: 0 }}
                          disabled={historyActionId === record.id}
                          onClick={() => viewAnswerSheet(record)}
                        >
                          <History size={17} />
                          View Answer Sheet
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {selectedHistory && (
                <div
                  className="about-card"
                  style={{
                    marginTop: "22px",
                    textAlign: "left",
                    padding: "22px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <span className="page-eyebrow">EXAM ANSWER SHEET</span>
                      <h2>{selectedHistory.original_filename}</h2>
                      <p>
                        Obtained Marks: {selectedHistory.marks} /{" "}
                        {selectedHistory.total_marks}
                      </p>
                    </div>

                    <button
                      type="button"
                      className="submit-complaint"
                      style={{ margin: 0 }}
                      onClick={() => {
                        setSelectedHistory(null);
                        setAnswerSheet(null);
                      }}
                    >
                      Close
                    </button>
                  </div>

                  {answerSheetLoading ? (
                    <p>Loading answer sheet...</p>
                  ) : answerSheet ? (
                    ["easy", "medium", "hard"].map((level) => (
                      <div key={level} style={{ marginTop: "22px" }}>
                        <h3
                          style={{
                            textTransform: "capitalize",
                            marginBottom: "12px",
                          }}
                        >
                          {level} Questions
                        </h3>

                        {(Array.isArray(answerSheet[level])
                          ? answerSheet[level]
                          : []
                        ).map((item, index) => (
                          <div
                            key={`${level}-${index}`}
                            style={{
                              borderTop: "1px solid #263650",
                              padding: "14px 0",
                            }}
                          >
                            <strong>
                              {index + 1}. {item.question}
                            </strong>

                            <p style={{ margin: "8px 0 4px" }}>
                              Your answer:{" "}
                              {item.selectedAnswer || "Not attempted"}
                            </p>

                            <p
                              style={{
                                margin: "4px 0",
                                color: "#4ade80",
                              }}
                            >
                              Correct answer: {item.correctAnswer}
                            </p>

                            <p
                              style={{
                                margin: "4px 0",
                                color: item.isCorrect
                                  ? "#4ade80"
                                  : "#f87171",
                              }}
                            >
                              {item.isCorrect
                                ? `Correct · ${item.marks} marks`
                                : "Incorrect · 0 marks"}
                            </p>
                          </div>
                        ))}
                      </div>
                    ))
                  ) : (
                    <p>Answer sheet could not be found.</p>
                  )}
                </div>
              )}
            </section>
          )}

        </div>
      </main>
    </div>
  );
}

export default Dashboard;