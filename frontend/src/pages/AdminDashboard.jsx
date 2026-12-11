
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import {
  Code2,
  LayoutDashboard,
  Users,
  LogIn,
  MessageSquareWarning,
  UserRound,
  Info,
  UsersRound,
  Settings,
  Bell,
  Search,
  Menu,
  X,
  LogOut,
  ChevronRight,
  Mail,
  Calendar,
  ShieldCheck,
  Hash,
} from "lucide-react";

import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [admin, setAdmin] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(false);
  const [complaintsError, setComplaintsError] = useState("");

  const [dashboardStats, setDashboardStats] = useState({
    totalUsers: 0,
    totalLogins: 0,
    totalComplaints: 0,
  });

  const [loginHistory, setLoginHistory] = useState([]);
  const [loginHistoryLoading, setLoginHistoryLoading] = useState(false);
  const [loginHistoryError, setLoginHistoryError] = useState("");

  // FETCH ADMIN PROFILE
  useEffect(() => {
    const fetchAdminProfile = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin-login", { replace: true });
        return;
      }

      try {
        setProfileLoading(true);
        setProfileError("");

        const response = await fetch(
          "http://localhost:5003/api/admin/profile",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("admin");
          navigate("/admin-login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch admin profile"
          );
        }

        setAdmin(data.admin);
        localStorage.setItem("admin", JSON.stringify(data.admin));
      } catch (error) {
        console.error("Profile error:", error);
        setProfileError(error.message);
      } finally {
        setProfileLoading(false);
      }
    };

    fetchAdminProfile();
  }, [navigate]);

  // FETCH DASHBOARD STATISTICS
  useEffect(() => {
    const fetchDashboardStats = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin-login", { replace: true });
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5003/api/admin/stats",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("admin");
          navigate("/admin-login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch dashboard statistics"
          );
        }

        setDashboardStats({
          totalUsers: Number(data.stats?.totalUsers ?? 0),
          totalLogins: Number(data.stats?.totalLogins ?? 0),
          totalComplaints: Number(data.stats?.totalComplaints ?? 0),
        });
      } catch (error) {
        console.error("Dashboard stats error:", error);
      }
    };

    fetchDashboardStats();
  }, [navigate]);

  // FETCH COMPLAINTS
  useEffect(() => {
    if (activePage !== "Complaints") return;

    const fetchComplaints = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin-login", { replace: true });
        return;
      }

      try {
        setComplaintsLoading(true);
        setComplaintsError("");

        const response = await fetch(
          "http://localhost:5003/api/admin/complaints",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("admin");
          navigate("/admin-login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch complaints"
          );
        }

        setComplaints(data.complaints || []);
      } catch (error) {
        console.error("Complaints error:", error);
        setComplaintsError(error.message);
      } finally {
        setComplaintsLoading(false);
      }
    };

    fetchComplaints();
  }, [activePage, navigate]);

  // FETCH LOGIN HISTORY
  useEffect(() => {
    if (activePage !== "Login History") return;

    const fetchLoginHistory = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin-login", { replace: true });
        return;
      }

      try {
        setLoginHistoryLoading(true);
        setLoginHistoryError("");

        const response = await fetch(
          "http://localhost:5003/api/admin/login-history",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("admin");
          navigate("/admin-login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to fetch login history"
          );
        }

        setLoginHistory(data.loginHistory || []);
      } catch (error) {
        console.error("Login history error:", error);
        setLoginHistoryError(error.message);
      } finally {
        setLoginHistoryLoading(false);
      }
    };

    fetchLoginHistory();
  }, [activePage, navigate]);

  // SIDEBAR MENU
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "All Users", icon: Users },
    { name: "Login History", icon: LogIn },
    { name: "Complaints", icon: MessageSquareWarning },
    { name: "About Website", icon: Info },
    { name: "Our Team", icon: UsersRound },
    { name: "Settings", icon: Settings },
  ];

  // DASHBOARD STATISTICS
  const stats = [
    {
      title: "Total Users",
      value: dashboardStats.totalUsers,
      icon: Users,
      color: "blue",
      description: "Registered users",
    },
    {
      title: "Total Logins",
      value: dashboardStats.totalLogins,
      icon: LogIn,
      color: "green",
      description: "Successful logins",
      page: "Login History",
    },
    {
      title: "Total Complaints",
      value: dashboardStats.totalComplaints,
      icon: MessageSquareWarning,
      color: "orange",
      description: "Complaints received",
      page: "Complaints",
    },
  ];

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    navigate("/admin-login", { replace: true });
  };

  // OPEN PAGE
  const openPage = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  // FORMAT DATE
  const formattedDate = admin?.createdAt
    ? new Date(admin.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${
          sidebarOpen ? "sidebar-open" : ""
        }`}
      >
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Code2 size={25} />
          </div>

          <h2>
            LeetSolve<span>AI</span>
          </h2>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="admin-menu-heading">ADMIN MENU</div>

        <nav className="admin-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`admin-nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => openPage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {activePage === item.name && (
                  <ChevronRight
                    size={17}
                    className="nav-arrow"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-user">
            <div className="admin-avatar">
              {admin?.fullName?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <h4>{admin?.fullName || "Administrator"}</h4>
              <span>Admin Account</span>
            </div>
          </div>

          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="admin-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <main className="admin-main">
        {/* TOPBAR */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={23} />
            </button>

            <div>
              <span className="admin-breadcrumb">
                Admin Panel / {activePage}
              </span>
              <h2>{activePage}</h2>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button className="admin-icon-button" aria-label="Search">
              <Search size={19} />
            </button>

            <button
              className="admin-icon-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="admin-top-profile">
              <div className="admin-avatar">
                {admin?.fullName?.charAt(0)?.toUpperCase() || "A"}
              </div>

              <div>
                <h4>{admin?.fullName || "Administrator"}</h4>
                <span>Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="admin-content">
          {/* DASHBOARD */}
          {activePage === "Dashboard" && (
            <>
              <div className="admin-welcome">
                <div>
                  <span className="admin-welcome-tag">
                    ADMINISTRATION
                  </span>

                  <h1>
                    Welcome, {admin?.fullName || "Administrator"}!
                  </h1>

                  <p>
                    Manage your LeetSolveAI platform from one place.
                  </p>
                </div>

                <div className="admin-welcome-icon">
                  <LayoutDashboard size={35} />
                </div>
              </div>

              <section className="admin-stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      className={`admin-stat-card ${
                        stat.page ? "admin-stat-clickable" : ""
                      }`}
                      key={stat.title}
                      onClick={
                        stat.page
                          ? () => openPage(stat.page)
                          : undefined
                      }
                      style={{
                        cursor: stat.page ? "pointer" : "default",
                      }}
                      role={stat.page ? "button" : undefined}
                      tabIndex={stat.page ? 0 : undefined}
                      onKeyDown={
                        stat.page
                          ? (e) => {
                              if (
                                e.key === "Enter" ||
                                e.key === " "
                              ) {
                                e.preventDefault();
                                openPage(stat.page);
                              }
                            }
                          : undefined
                      }
                    >
                      <div className={`admin-stat-icon ${stat.color}`}>
                        <Icon size={23} />
                      </div>

                      <div>
                        <p>{stat.title}</p>
                        <h2>{stat.value}</h2>
                        <span>{stat.description}</span>
                      </div>
                    </div>
                  );
                })}

                <div
                  className="admin-stat-card admin-profile-card"
                  onClick={() => openPage("Profile")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openPage("Profile");
                    }
                  }}
                >
                  <div className="admin-stat-icon purple">
                    <UserRound size={23} />
                  </div>

                  <div>
                    <p>Admin Profile</p>
                    <h2>My Profile</h2>
                    <span>View account details</span>
                  </div>
                </div>
              </section>

              <section className="admin-about-card">
                <div className="admin-about-icon">
                  <Info size={25} />
                </div>

                <div className="admin-about-content">
                  <span>ABOUT THE PROJECT</span>
                  <h2>About LeetSolveAI</h2>

                  <p>
                    LeetSolveAI is a coding practice and learning
                    platform designed to help students improve their
                    problem-solving skills, practice Data Structures
                    and Algorithms, and prepare for technical interviews.
                  </p>

                  <button
                    onClick={() => openPage("About Website")}
                  >
                    Explore Project
                    <ChevronRight size={17} />
                  </button>
                </div>
              </section>
            </>
          )}

          {/* ADMIN PROFILE */}
          {activePage === "Profile" && (
            <section className="admin-profile-page">
              {profileLoading ? (
                <div className="admin-profile-loading">
                  Loading admin profile...
                </div>
              ) : profileError ? (
                <div className="admin-profile-loading">
                  <p>{profileError}</p>
                  <button onClick={() => window.location.reload()}>
                    Try Again
                  </button>
                </div>
              ) : admin ? (
                <>
                  <div className="profile-page-heading">
                    <div>
                      <span>ACCOUNT MANAGEMENT</span>
                      <h1>My Profile</h1>
                      <p>
                        View your administrator account information.
                      </p>
                    </div>

                    <div className="profile-status">
                      <span className="profile-status-dot"></span>
                      Active Account
                    </div>
                  </div>

                  <div className="profile-overview-card">
                    <div className="profile-avatar-large">
                      {admin.fullName?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div className="profile-overview-info">
                      <h2>{admin.fullName || "Administrator"}</h2>
                      <p>{admin.email}</p>

                      <div className="profile-role-badge">
                        <ShieldCheck size={15} />
                        Verified Administrator
                      </div>
                    </div>

                    <div className="profile-overview-id">
                      <span>ADMIN ID</span>
                      <h3>#{admin.id}</h3>
                    </div>
                  </div>

                  <div className="profile-section-heading">
                    <div>
                      <h2>Personal Information</h2>
                      <p>Your registered administrator details</p>
                    </div>
                  </div>

                  <div className="profile-details-grid">
                    <div className="profile-detail-card">
                      <div className="profile-detail-icon">
                        <UserRound size={20} />
                      </div>
                      <div>
                        <span>Full Name</span>
                        <h3>{admin.fullName || "Not available"}</h3>
                      </div>
                    </div>

                    <div className="profile-detail-card">
                      <div className="profile-detail-icon">
                        <Mail size={20} />
                      </div>
                      <div>
                        <span>Email Address</span>
                        <h3>{admin.email || "Not available"}</h3>
                      </div>
                    </div>

                    <div className="profile-detail-card">
                      <div className="profile-detail-icon">
                        <Hash size={20} />
                      </div>
                      <div>
                        <span>Administrator ID</span>
                        <h3>#{admin.id}</h3>
                      </div>
                    </div>

                    <div className="profile-detail-card">
                      <div className="profile-detail-icon">
                        <ShieldCheck size={20} />
                      </div>
                      <div>
                        <span>Account Role</span>
                        <h3>Administrator</h3>
                      </div>
                    </div>

                    <div className="profile-detail-card">
                      <div className="profile-detail-icon">
                        <Calendar size={20} />
                      </div>
                      <div>
                        <span>Account Created</span>
                        <h3>{formattedDate}</h3>
                      </div>
                    </div>
                  </div>

                  <div className="profile-security-card">
                    <div className="profile-security-icon">
                      <ShieldCheck size={23} />
                    </div>

                    <div>
                      <h3>Account Security</h3>
                      <p>
                        Your administrator account is protected with
                        authentication and role-based access control.
                      </p>
                    </div>

                    <span className="profile-secure-label">
                      Protected
                    </span>
                  </div>
                </>
              ) : (
                <div className="admin-profile-loading">
                  Admin profile not available.
                </div>
              )}
            </section>
          )}

          {/* LOGIN HISTORY */}
          {activePage === "Login History" && (
            <section className="admin-complaints-page">
              <div className="profile-page-heading">
                <div>
                  <span>USER ACTIVITY</span>
                  <h1>Login History</h1>
                  <p>
                    View successful login records of registered users.
                  </p>
                </div>

                <div className="profile-status">
                  <span className="profile-status-dot"></span>
                  {loginHistory.length} Total
                </div>
              </div>

              {loginHistoryLoading ? (
                <div className="admin-placeholder-card">
                  <p>Loading login history...</p>
                </div>
              ) : loginHistoryError ? (
                <div className="admin-placeholder-card">
                  <h2>Unable to load login history</h2>
                  <p>{loginHistoryError}</p>
                </div>
              ) : loginHistory.length === 0 ? (
                <div className="admin-placeholder-card">
                  <div className="admin-placeholder-icon">
                    <LogIn size={32} />
                  </div>

                  <h2>No login history yet</h2>
                  <p>Successful user logins will appear here.</p>
                </div>
              ) : (
                <div className="admin-complaints-list">
                  {loginHistory.map((login) => (
                    <article
                      className="admin-placeholder-card"
                      key={login.id}
                      style={{
                        textAlign: "left",
                        alignItems: "stretch",
                        marginBottom: "18px",
                      }}
                    >
                      <h2 style={{ margin: 0 }}>
                        {login.fullName}
                      </h2>

                      <p style={{ marginTop: "8px" }}>
                        {login.email}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          gap: "18px",
                          flexWrap: "wrap",
                          marginTop: "12px",
                          fontSize: "14px",
                        }}
                      >
                        <span>
                          <strong>Login ID:</strong> #{login.id}
                        </span>

                        <span>
                          <strong>User ID:</strong> {login.userId}
                        </span>

                        <span>
                          <strong>Login Time:</strong>{" "}
                          {login.loginTime
                            ? new Date(login.loginTime).toLocaleString("en-IN")
                            : "Not available"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* COMPLAINTS MANAGEMENT */}
          {activePage === "Complaints" && (
            <section className="admin-complaints-page">
              <div className="profile-page-heading">
                <div>
                  <span>USER SUPPORT</span>
                  <h1>Complaints Management</h1>
                  <p>
                    Review complaints submitted by registered users.
                  </p>
                </div>

                <div className="profile-status">
                  <span className="profile-status-dot"></span>
                  {complaints.length} Total
                </div>
              </div>

              {complaintsLoading ? (
                <div className="admin-placeholder-card">
                  <p>Loading complaints...</p>
                </div>
              ) : complaintsError ? (
                <div className="admin-placeholder-card">
                  <h2>Unable to load complaints</h2>
                  <p>{complaintsError}</p>
                </div>
              ) : complaints.length === 0 ? (
                <div className="admin-placeholder-card">
                  <div className="admin-placeholder-icon">
                    <MessageSquareWarning size={32} />
                  </div>

                  <h2>No complaints yet</h2>
                  <p>
                    User-submitted complaints will appear here.
                  </p>
                </div>
              ) : (
                <div className="admin-complaints-list">
                  {complaints.map((complaint) => (
                    <article
                      className="admin-placeholder-card"
                      key={complaint.id}
                      style={{
                        textAlign: "left",
                        alignItems: "stretch",
                        marginBottom: "18px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "12px",
                          flexWrap: "wrap",
                          alignItems: "center",
                        }}
                      >
                        <h2 style={{ margin: 0 }}>
                          {complaint.subject}
                        </h2>

                        <span className="profile-status">
                          {complaint.status || "Pending"}
                        </span>
                      </div>

                      <p style={{ marginTop: "12px" }}>
                        {complaint.description}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          gap: "18px",
                          flexWrap: "wrap",
                          marginTop: "12px",
                          fontSize: "14px",
                        }}
                      >
                        <span>
                          <strong>Complaint ID:</strong> #{complaint.id}
                        </span>

                        <span>
                          <strong>User ID:</strong> {complaint.userId}
                        </span>

                        <span>
                          <strong>Name:</strong> {complaint.fullName}
                        </span>

                        <span>
                          <strong>Email:</strong> {complaint.email}
                        </span>

                        <span>
                          <strong>Submitted:</strong>{" "}
                          {complaint.createdAt
                            ? new Date(complaint.createdAt).toLocaleString("en-IN")
                            : "Not available"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* OTHER PAGES */}
          {activePage !== "Dashboard" &&
            activePage !== "Profile" &&
            activePage !== "Complaints" &&
            activePage !== "Login History" && (
              <section className="admin-placeholder-card">
                <div className="admin-placeholder-icon">
                  {activePage === "All Users" && (
                    <Users size={32} />
                  )}

                  {activePage === "About Website" && (
                    <Info size={32} />
                  )}

                  {activePage === "Our Team" && (
                    <UsersRound size={32} />
                  )}

                  {activePage === "Settings" && (
                    <Settings size={32} />
                  )}
                </div>

                <h2>{activePage}</h2>

                <p>
                  This section will be developed in the next step.
                </p>
              </section>
            )}
        </div>

        {/* FOOTER */}
        <footer className="admin-footer">
          © 2026 LeetSolveAI. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
