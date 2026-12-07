import { useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import "./App.css";

function App() {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [applications, setApplications] = useState(() => {
    const savedApplications = localStorage.getItem("jobApplications");
    return savedApplications ? JSON.parse(savedApplications) : [];
  });
const [activities, setActivities] = useState(() => {
  const savedActivities = localStorage.getItem("jobActivities");
  return savedActivities ? JSON.parse(savedActivities) : [];
});
const [searchTerm, setSearchTerm] = useState("");

const [statusFilter, setStatusFilter] = useState("All");
const [sortOrder, setSortOrder] = useState("newest");

const addActivity = (type, company, jobTitle, details) => {
  const newActivity = {
    id: Date.now(),
    type,
    company,
    jobTitle,
    details,
    timestamp: new Date().toISOString(),
  };

  const updatedActivities = [newActivity, ...activities];

  setActivities(updatedActivities);

  localStorage.setItem(
    "jobActivities",
    JSON.stringify(updatedActivities)
  );
};

 const totalApplications = applications.length;

  const interviewCount = applications.filter(
    (app) => app.status === "Interview"
  ).length;

  const pendingCount = applications.filter(
    (app) => app.status === "Applied" || app.status === "Pending"
  ).length;

  const offerCount = applications.filter(
    (app) => app.status === "Offer"
  ).length;
const chartData = [
  {
    name: "Applied",
    value: applications.filter((app) => app.status === "Applied").length,
  },
  {
    name: "Pending",
    value: applications.filter((app) => app.status === "Pending").length,
  },
  {
    name: "Interview",
    value: applications.filter((app) => app.status === "Interview").length,
  },
  {
    name: "Offer",
    value: applications.filter((app) => app.status === "Offer").length,
  },
];

const chartColors = ["#3b82f6", "#f59e0b", "#8b5cf6", "#10b981"];
const monthlyApplicationData = Array.from({ length: 6 }, (_, index) => {
  const monthDate = new Date();

  monthDate.setDate(1);
  monthDate.setMonth(monthDate.getMonth() - (5 - index));

  const monthKey = `${monthDate.getFullYear()}-${String(
    monthDate.getMonth() + 1
  ).padStart(2, "0")}`;

  return {
    month: monthDate.toLocaleString("en-US", {
      month: "short",
      year: "2-digit",
    }),

    applications: applications.filter((app) => {
      if (!app.applicationDate) return false;

      return app.applicationDate.slice(0, 7) === monthKey;
    }).length,
  };
});
const successRate =
  totalApplications === 0
    ? 0
    : Math.round((offerCount / totalApplications) * 100);
const filteredApplications = applications.filter((app) => {
  const matchesSearch =
    app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());

  const matchesStatus =
    statusFilter === "All" || app.status === statusFilter;

  return matchesSearch && matchesStatus;
});
const sortedApplications = [...filteredApplications].sort((a, b) => {
  if (sortOrder === "newest") {
    return new Date(b.applicationDate) - new Date(a.applicationDate);
  }

  if (sortOrder === "oldest") {
    return new Date(a.applicationDate) - new Date(b.applicationDate);
  }

  if (sortOrder === "company") {
    return a.company.localeCompare(b.company);
  }

  return 0;
});

const handleAddApplication = (event) => {
 event.preventDefault();
  const formData = new FormData(event.currentTarget);

  const newApplication = {
    id: Date.now(),
    company: formData.get("company"),
    jobTitle: formData.get("jobTitle"),
    location: formData.get("location"),
    jobType: formData.get("jobType"),
    applicationDate: formData.get("applicationDate"),
    status: formData.get("status"),
    notes: formData.get("notes"),
  };

  const updatedApplications = [...applications, newApplication];

  setApplications(updatedApplications);

  localStorage.setItem(
    "jobApplications",
    JSON.stringify(updatedApplications)
  );
addActivity(
  "Added",
  newApplication.company,
  newApplication.jobTitle,
  "Application submitted"
);
  event.currentTarget.reset();
  setShowModal(false);
};
const handleEditApplication = (event) => {
  event.preventDefault();

  const formData = new FormData(event.currentTarget);
const existingApplication = applications.find(
  (app) => app.id === editingId
);

 const updatedApplications = applications.map((app) =>
    app.id === editingId
      ? {
          ...app,
          company: formData.get("company"),
          jobTitle: formData.get("jobTitle"),
          location: formData.get("location"),
          jobType: formData.get("jobType"),
          applicationDate: formData.get("applicationDate"),
          status: formData.get("status"),
          notes: formData.get("notes"),
        }
      : app
  );

  setApplications(updatedApplications);

  localStorage.setItem(
    "jobApplications",
    JSON.stringify(updatedApplications)
  );
const newStatus = formData.get("status");

if (existingApplication && existingApplication.status !== newStatus) {
  const activityDetails =
    newStatus === "Offer"
      ? `Offer received (previous status: ${existingApplication.status})`
      : `Status changed from ${existingApplication.status} to ${newStatus}`;

  addActivity(
    newStatus === "Offer" ? "Offer Received" : "Status Updated",
    existingApplication.company,
    existingApplication.jobTitle,
    activityDetails
  );
}

setEditingId(null);
setShowModal(false);
};

const openEditModal = (id) => {
  setEditingId(id);
  setShowModal(true);
};
const handleDeleteApplication = (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this application?"
  );

  if (!confirmDelete) return;
const deletedApplication = applications.find(
  (app) => app.id === id
);

  const updatedApplications = applications.filter(
    (app) => app.id !== id
  );

  setApplications(updatedApplications);

  localStorage.setItem(
    "jobApplications",
    JSON.stringify(updatedApplications)
  );
if (deletedApplication) {
  addActivity(
    "Deleted",
    deletedApplication.company,
    deletedApplication.jobTitle,
    "Application deleted"
  );
}
};
 return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <span>🚀</span>
          <h2>JobTrack Pro</h2>
        </div>


<nav className="sidebar-nav">
  <a href="#" className="nav-link active">
    <span className="nav-icon" aria-hidden="true">▦</span>
    <span>Dashboard</span>
  </a>

  <a href="#" className="nav-link">
    <span className="nav-icon" aria-hidden="true">▤</span>
    <span>Applications</span>
  </a>

  <a href="#" className="nav-link">
    <span className="nav-icon" aria-hidden="true">◷</span>
    <span>Interviews</span>
  </a>

  <a href="#" className="nav-link">
    <span className="nav-icon" aria-hidden="true">▣</span>
    <span>Companies</span>
  </a>

  <a href="#" className="nav-link">
    <span className="nav-icon" aria-hidden="true">⚙</span>
    <span>Settings</span>
  </a>
</nav>

        <div className="sidebar-footer">
          <p>Built by</p>
          <strong>Stephen Saitoti</strong>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's your job search overview.</p>
          </div>

          <button
            className="add-button"
           onClick={() => {
  setEditingId(null);
  setShowModal(true);
}}
          >
            + Add Application
          </button>
        </header>

       <section className="stats-grid">
  <div className="stat-card">
    <p>Total Applications</p>
    <h2>{totalApplications}</h2>
    <span>All submitted applications</span>
  </div>

  <div className="stat-card">
    <p>Interviews</p>
    <h2>{interviewCount}</h2>
    <span>Interview opportunities</span>
  </div>

  <div className="stat-card">
    <p>Pending</p>
    <h2>{pendingCount}</h2>
    <span>Awaiting responses</span>
  </div>

  <div className="stat-card">
    <p>Offers</p>
    <h2>{offerCount}</h2>
    <span>Job offers received</span>
  </div>
<div className="stat-card">
  <p>Success Rate</p>
  <h2>{successRate}%</h2>
  <span>Applications resulting in offers</span>
</div>
</section>


<section className="chart-section">
  <div className="section-header">
    <h2>Application Status Overview</h2>
  </div>

  <div className="chart-container">
    {applications.length === 0 ? (
      <p>No application data available yet.</p>
    ) : (
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={65}
            outerRadius={100}
            paddingAngle={3}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={chartColors[index]}
              />
            ))}
          </Pie>

          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    )}
  </div>
</section>
<section className="monthly-chart-section">
  <div className="section-header">
    <h2>Monthly Application Trend</h2>
  </div>

  <div className="monthly-chart-container">
    {applications.length === 0 ? (
      <p>No application data available yet.</p>
    ) : (
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={monthlyApplicationData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar
            dataKey="applications"
            fill="#3b82f6"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    )}
  </div>
</section>
<section className="activity-section">
  <div className="section-header">
    <h2>Recent Activity</h2>
  </div>

  {activities.length === 0 ? (
    <p>No recent activity yet.</p>
  ) : (
    <div className="activity-list">
      {activities.slice(0, 5).map((activity) => (
        <div className="activity-item" key={activity.id}>
          <div className="activity-icon">
            {activity.type === "Added"
              ? "📝"
              : activity.type === "Deleted"
              ? "🗑️"
              : activity.type === "Offer Received"
              ? "🎉"
              : "🔄"}
          </div>

          <div className="activity-details">
            <strong>{activity.type}</strong>
            <p>{activity.jobTitle} at {activity.company}</p>
            <span>{activity.details}</span>
            <small>
              {new Date(activity.timestamp).toLocaleString()}
            </small>
          </div>
        </div>
      ))}
    </div>
  )}
</section>
          <section className="applications-section">
<div className="section-header">
            <h2>Recent Applications</h2>
            <button className="view-button">View All</button>
          </div>
<div className="application-filters">
  <input
    type="text"
    placeholder="Search by company or job title..."
    value={searchTerm}
    onChange={(event) => setSearchTerm(event.target.value)}
  />

  <select
    value={statusFilter}
    onChange={(event) => setStatusFilter(event.target.value)}
  >
    <option value="All">All Statuses</option>
    <option value="Applied">Applied</option>
    <option value="Interview">Interview</option>
    <option value="Pending">Pending</option>
    <option value="Offer">Offer</option>
  </select>
  <select
    value={sortOrder}
    onChange={(event) => setSortOrder(event.target.value)}
  >
    <option value="newest">Newest First</option>
    <option value="oldest">Oldest First</option>
    <option value="company">Company Name (A-Z)</option>
  </select>

  <button
    type="button"
    className="view-button"
    onClick={() => {
      setSearchTerm("");
      setStatusFilter("All");
    }}
  >
    Clear Filters
  </button>
</div>
       {filteredApplications.length === 0 ? (
  <div className="empty-state">
    {applications.length === 0 ? (
      <>
        <h3>No applications yet</h3>
        <p>Start tracking your job search by adding your first application.</p>
      </>
    ) : (
      <>
        <h3>No matching applications</h3>
        <p>Try changing your search or status filter.</p>
      </>
    )}
  </div>
) : (
  <div className="applications-list">
  {sortedApplications.map((app) => (
      <div className="application-card" key={app.id}>
        <div>
          <h3>{app.jobTitle}</h3>
          <p>{app.company}</p>
          <span>{app.location}</span>
        </div>

        <div>
          <strong>{app.status}</strong>
          <p>{app.jobType}</p>
          <span>{app.applicationDate}</span>
        </div>
        <div className="application-actions">
          <button
            type="button"
            className="view-button"
            onClick={() => openEditModal(app.id)}
          >
            Edit
          </button>
<button
  type="button"
  className="view-button"
  onClick={() => handleDeleteApplication(app.id)}
>
  Delete
</button>
        </div>
      </div>
    ))}
  </div>
)}
        </section>
      </main>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
           <h2>{editingId !== null ? "Edit Application" : "Add New Application"}</h2>
           <p>
  {editingId !== null
    ? "Update the details of your application."
    : "Enter the details of the job you applied for."}
</p>
<form
  className="application-form"
  onSubmit={editingId !== null ? handleEditApplication : handleAddApplication}
>
  <label>Company Name</label>
<input
  type="text"
  name="company"
  placeholder="e.g. Safaricom"
  defaultValue={applications.find((app) => app.id === editingId)?.company || ""}
  required
/>

<label>Job Title</label>
<input
  type="text"
  name="jobTitle"
  placeholder="e.g. SOC Analyst"
defaultValue={applications.find((app) => app.id === editingId)?.jobTitle || ""}
  required
/>

<label>Location</label>
<input
  type="text"
  name="location"
  placeholder="e.g. Nairobi, Kenya"
defaultValue={applications.find((app) => app.id === editingId)?.location || ""}
/>

<label>Job Type</label>
<select
  name="jobType"
  defaultValue={applications.find((app) => app.id === editingId)?.jobType || "Full-time"}
>
  <option>Full-time</option>
  <option>Part-time</option>
  <option>Internship</option>
  <option>Contract</option>
  <option>Remote</option>
</select>

<label>Application Date</label>
<input
  type="date"
  name="applicationDate"
defaultValue={applications.find((app) => app.id === editingId)?.applicationDate || ""}
  required
/>

<label>Application Status</label>
<select
  name="status"
  defaultValue={applications.find((app) => app.id === editingId)?.status || "Applied"}
>
  <option>Applied</option>
  <option>Interview</option>
  <option>Pending</option>
  <option>Rejected</option>
  <option>Offer</option>
</select>

<label>Notes</label>
<textarea
  name="notes"
  placeholder="Add any important details..."
defaultValue={applications.find((app) => app.id === editingId)?.notes || ""}
></textarea>


  <div className="form-actions">
    <button
      type="button"
      className="view-button"
      onClick={() => setShowModal(false)}
    >
      Cancel
    </button>

    <button type="submit" className="add-button">
      Save Application
    </button>
  </div>
</form>

          </div>
        </div>
      )}
    </div>
  );
}

export default App;
