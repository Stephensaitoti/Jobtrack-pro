import { useState } from "react";
import "./App.css";

function App() {
  const [showModal, setShowModal] = useState(false);

  const [applications, setApplications] = useState(() => {
    const savedApplications = localStorage.getItem("jobApplications");
    return savedApplications ? JSON.parse(savedApplications) : [];
  });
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

  event.currentTarget.reset();
  setShowModal(false);
};
  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <span>🚀</span>
          <h2>JobTrack Pro</h2>
        </div>

        <nav className="sidebar-nav">
          <a href="#" className="nav-link active">Dashboard</a>
          <a href="#" className="nav-link">Applications</a>
          <a href="#" className="nav-link">Interviews</a>
          <a href="#" className="nav-link">Companies</a>
          <a href="#" className="nav-link">Settings</a>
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
            onClick={() => setShowModal(true)}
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
</section>
         <section className="applications-section">
          <div className="section-header">
            <h2>Recent Applications</h2>
            <button className="view-button">View All</button>
          </div>

          {applications.length === 0 ? (
  <div className="empty-state">
    <h3>No applications yet</h3>
    <p>Start tracking your job search by adding your first application.</p>
  </div>
) : (
  <div className="applications-list">
    {applications.map((app) => (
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
      </div>
    ))}
  </div>
)}
        </section>
      </main>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add New Application</h2>
            <p>Enter the details of the job you applied for.</p>
<form className="application-form" onSubmit={handleAddApplication}>
  <label>Company Name</label>
<input
  type="text"
  name="company"
  placeholder="e.g. Safaricom"
  required
/>

<label>Job Title</label>
<input
  type="text"
  name="jobTitle"
  placeholder="e.g. SOC Analyst"
  required
/>

<label>Location</label>
<input
  type="text"
  name="location"
  placeholder="e.g. Nairobi, Kenya"
/>

<label>Job Type</label>
<select name="jobType">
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
  required
/>

<label>Application Status</label>
<select name="status">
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
