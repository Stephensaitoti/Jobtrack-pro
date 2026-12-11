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
  const [selectedApplicationCompanyId, setSelectedApplicationCompanyId] = useState("");
  const [returnToApplication, setReturnToApplication] = useState(false);
  const [applications, setApplications] = useState(() => {
    const savedApplications = localStorage.getItem("jobApplications");
    return savedApplications ? JSON.parse(savedApplications) : [];
  });

  const [interviews, setInterviews] = useState(() => {
    const savedInterviews = localStorage.getItem("jobInterviews");
    return savedInterviews ? JSON.parse(savedInterviews) : [];
  });
  const [companies, setCompanies] = useState(() => {
    const savedCompanies = localStorage.getItem("jobCompanies");
    return savedCompanies ? JSON.parse(savedCompanies) : [];
  });

  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [editingInterviewId, setEditingInterviewId] = useState(null);
const [activities, setActivities] = useState(() => {
  const savedActivities = localStorage.getItem("jobActivities");
  return savedActivities ? JSON.parse(savedActivities) : [];
});

const [dismissedReminders, setDismissedReminders] = useState(() => {
  const savedDismissals = localStorage.getItem("jobReminderDismissals");
  return savedDismissals ? JSON.parse(savedDismissals) : [];
});
const [searchTerm, setSearchTerm] = useState("");

const [statusFilter, setStatusFilter] = useState("All");
const [sortOrder, setSortOrder] = useState("newest");
const [activeSection, setActiveSection] = useState("Dashboard");
const [selectedApplicationId, setSelectedApplicationId] = useState(null);

const selectedApplication = applications.find(
  (app) => app.id === selectedApplicationId
);

const selectedCompany = companies.find(
  (company) =>
    String(company.id) === String(selectedApplication?.companyId)
);

const relatedInterviews = selectedApplication
  ? interviews.filter((interview) => {
      // New records have an applicationId property, even when explicitly unlinked.
      if (Object.prototype.hasOwnProperty.call(interview, "applicationId")) {
        return (
          interview.applicationId !== null &&
          String(interview.applicationId) === String(selectedApplication.id)
        );
      }

      // Backward compatibility: older records without applicationId
      return (
        interview.company === selectedApplication.company &&
        interview.jobTitle === selectedApplication.jobTitle
      );
    })
  : [];

const addActivity = (type, company, jobTitle, details) => {
  const newActivity = {
    id: crypto.randomUUID(),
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
// Application Intelligence Metrics
const rejectedCount = applications.filter(
  (app) => app.status === "Rejected"
).length;

const responseCount = interviewCount + rejectedCount + offerCount;

const interviewConversionCount = interviewCount + offerCount;

const responseRate =
  totalApplications === 0
    ? 0
    : Math.round((responseCount / totalApplications) * 100);

const interviewConversionRate =
  totalApplications === 0
    ? 0
    : Math.round((interviewConversionCount / totalApplications) * 100);

const offerConversionRate = successRate;

// Job Search Insights
const companyPerformance = Object.values(
  applications.reduce((groups, app) => {
    const company = app.company || "Unknown Company";

    if (!groups[company]) {
      groups[company] = {
        company,
        applications: 0,
        interviewOpportunities: 0,
      };
    }

    groups[company].applications += 1;

    if (app.status === "Interview" || app.status === "Offer") {
      groups[company].interviewOpportunities += 1;
    }

    return groups;
  }, {})
);

const topInterviewCompany = companyPerformance
  .filter((company) => company.interviewOpportunities > 0)
  .sort(
    (a, b) =>
      b.interviewOpportunities - a.interviewOpportunities
  )[0] || null;

const jobSearchInsights = [
  {
    title: "Application Pipeline",
    value: totalApplications,
    description:
      totalApplications === 0
        ? "Add applications to start tracking your job search."
        : `${pendingCount} applications are still awaiting responses.`,
  },
  {
    title: "Employer Engagement",
    value: topInterviewCompany
      ? topInterviewCompany.company
      : "Not available",
    description: topInterviewCompany
      ? `${topInterviewCompany.interviewOpportunities} application${topInterviewCompany.interviewOpportunities === 1 ? "" : "s"} reached interview or offer at this company.`
      : "No applications have reached the interview or offer stage yet.",
  },
  {
    title: "Follow-up Priorities",
    value: pendingCount,
    description:
      pendingCount > 0
        ? "Consider following up on applications awaiting responses."
        : "No applications are currently awaiting responses.",
  },
];


// Smart Follow-up Management
const today = new Date();
const todayKey = `${today.getFullYear()}-${String(
  today.getMonth() + 1
).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

const upcomingFollowUps = applications
  .filter(
    (app) =>
      app.followUpDate &&
      app.followUpStatus !== "Completed" &&
      app.followUpDate >= todayKey
  )
  .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

const overdueFollowUps = applications
  .filter(
    (app) =>
      app.followUpDate &&
      app.followUpStatus !== "Completed" &&
      app.followUpDate < todayKey
  )
  .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));

const completedFollowUps = applications.filter(
  (app) => app.followUpStatus === "Completed"
);

// Smart Application Reminder Engine
const reminderItems = [
  ...applications
    .filter(
      (app) =>
        app.followUpDate &&
        app.followUpStatus !== "Completed" &&
        !["Rejected", "Offer"].includes(app.status) &&
        app.followUpDate <= todayKey
    )
    .map((app) => ({
      id: `followup-${app.id}`,
      type: "Follow-up",
      company: app.company,
      jobTitle: app.jobTitle,
      date: app.followUpDate,
      priority: app.followUpDate < todayKey ? "Urgent" : "High",
      message:
        app.followUpDate < todayKey
          ? "This follow-up is overdue."
          : "Your follow-up is due today.",
    })),

  ...applications
    .filter((app) => {
      if (!["Applied", "Pending"].includes(app.status)) return false;
      if (!app.applicationDate) return false;

      const elapsedDays = Math.floor(
        (new Date(todayKey + "T00:00:00") -
          new Date(app.applicationDate + "T00:00:00")) /
          86400000
      );

      return elapsedDays >= 7;
    })
    .map((app) => {
      const elapsedDays = Math.floor(
        (new Date(todayKey + "T00:00:00") -
          new Date(app.applicationDate + "T00:00:00")) /
          86400000
      );

      return {
        id: `waiting-${app.id}`,
        type: "Waiting for Response",
        company: app.company,
        jobTitle: app.jobTitle,
        date: app.applicationDate,
        priority: elapsedDays >= 14 ? "Urgent" : "Medium",
        message: `Awaiting a response for ${elapsedDays} days.`,
      };
    }),

  ...interviews
    .filter((interview) => {
      if (interview.status !== "Scheduled" || !interview.date) {
        return false;
      }

      const daysUntil = Math.floor(
        (new Date(interview.date + "T00:00:00") -
          new Date(todayKey + "T00:00:00")) /
          86400000
      );

      return daysUntil >= 0 && daysUntil <= 7;
    })
    .map((interview) => ({
      id: `interview-${interview.id}`,
      type: "Upcoming Interview",
      company: interview.company,
      jobTitle: interview.jobTitle,
      date: interview.date,
      priority: "Upcoming",
      message: `Interview scheduled${interview.time ? ` at ${interview.time}` : ""}.`,
    })),
];

const reminderPriority = {
  Urgent: 1,
  High: 2,
  Medium: 3,
  Upcoming: 4,
};

const activeReminders = reminderItems
  .filter((reminder) => !dismissedReminders.includes(reminder.id))
  .sort(
    (a, b) =>
      reminderPriority[a.priority] - reminderPriority[b.priority] ||
      a.date.localeCompare(b.date)
  );

const dismissReminder = (reminderId) => {
  const updatedDismissals = [...dismissedReminders, reminderId];

  setDismissedReminders(updatedDismissals);

  localStorage.setItem(
    "jobReminderDismissals",
    JSON.stringify(updatedDismissals)
  );
};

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
  const selectedCompanyId = formData.get("companyId");
  const selectedCompany = companies.find(
    (company) => String(company.id) === selectedCompanyId
  );
  const legacyCompany = selectedCompanyId?.startsWith("legacy:")
    ? selectedCompanyId.slice(7)
    : null;

  const newApplication = {
    id: crypto.randomUUID(),
    companyId: selectedCompany?.id ?? null,
    company: selectedCompany?.name ?? legacyCompany ?? "",
    jobTitle: formData.get("jobTitle"),
    location: formData.get("location"),
    jobType: formData.get("jobType"),
    applicationDate: formData.get("applicationDate"),
    followUpDate: formData.get("followUpDate"),
    followUpStatus: formData.get("followUpDate") ? "Scheduled" : "Not Scheduled",
    status: formData.get("status"),
    statusHistory: [
      {
        status: formData.get("status"),
        date: new Date().toISOString(),
      },
    ],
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

  const selectedCompanyId = formData.get("companyId");
  const selectedCompany = companies.find(
    (company) => String(company.id) === selectedCompanyId
  );

  const legacyCompany = selectedCompanyId?.startsWith("legacy:")
    ? selectedCompanyId.slice(7)
    : null;

  const companyName =
    selectedCompany?.name ??
    legacyCompany ??
    existingApplication?.company ??
    "";

  const newStatus = formData.get("status");

  const updatedApplications = applications.map((app) => {
    if (app.id !== editingId) return app;

    const previousHistory = app.statusHistory ?? [
      {
        status: app.status,
        date: app.applicationDate
          ? new Date(app.applicationDate).toISOString()
          : new Date().toISOString(),
      },
    ];

    const statusHistory =
      app.status === newStatus
        ? previousHistory
        : [
            ...previousHistory,
            {
              status: newStatus,
              date: new Date().toISOString(),
            },
          ];

    return {
      ...app,
      companyId: selectedCompany?.id ?? null,
      company: companyName,
      jobTitle: formData.get("jobTitle"),
      location: formData.get("location"),
      jobType: formData.get("jobType"),
      applicationDate: formData.get("applicationDate"),
      followUpDate: formData.get("followUpDate"),
      followUpStatus: formData.get("followUpDate")
        ? (
            app.followUpDate === formData.get("followUpDate")
              ? app.followUpStatus || "Scheduled"
              : "Scheduled"
          )
        : "Not Scheduled",
      status: newStatus,
      statusHistory,
      notes: formData.get("notes"),
    };
  });

  setApplications(updatedApplications);

  localStorage.setItem(
    "jobApplications",
    JSON.stringify(updatedApplications)
  );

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

const handleCompleteFollowUp = (id) => {
  const application = applications.find((app) => app.id === id);

  if (!application || !application.followUpDate) return;
  if (application.followUpStatus === "Completed") return;

  const updatedApplications = applications.map((app) =>
    app.id === id
      ? {
          ...app,
          followUpStatus: "Completed",
          followUpCompletedAt: new Date().toISOString(),
        }
      : app
  );

  setApplications(updatedApplications);

  localStorage.setItem(
    "jobApplications",
    JSON.stringify(updatedApplications)
  );

  addActivity(
    "Follow-up Completed",
    application.company,
    application.jobTitle,
    `Follow-up completed for ${application.followUpDate}`
  );
};

const openEditModal = (id) => {
  const app = applications.find((item) => item.id === id);
  const linkedCompany = companies.find(
    (company) => String(company.id) === String(app?.companyId)
  );
  setSelectedApplicationCompanyId(
    linkedCompany ? String(linkedCompany.id) : app?.company ? `legacy:${app.company}` : ""
  );
  setReturnToApplication(false);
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

  const handleAddCompany = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const newCompany = {
      id: Date.now(),
      name: formData.get("name"),
      industry: formData.get("industry"),
      website: formData.get("website"),
      location: formData.get("location"),
      contactPerson: formData.get("contactPerson"),
      contactEmail: formData.get("contactEmail"),
      notes: formData.get("notes"),
    };

    const updatedCompanies = [...companies, newCompany];

    setCompanies(updatedCompanies);

    localStorage.setItem(
      "jobCompanies",
      JSON.stringify(updatedCompanies)
    );

    if (returnToApplication) {
      setSelectedApplicationCompanyId(String(newCompany.id));
    }
    setReturnToApplication(false);
    setShowCompanyModal(false);
  };

  const openCompanyEditModal = (id) => {
    setReturnToApplication(false);
    setEditingCompanyId(id);
    setShowCompanyModal(true);
  };

  const handleEditCompany = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const updatedCompanies = companies.map((company) =>
      company.id === editingCompanyId
        ? {
            ...company,
            name: formData.get("name"),
            industry: formData.get("industry"),
            website: formData.get("website"),
            location: formData.get("location"),
            contactPerson: formData.get("contactPerson"),
            contactEmail: formData.get("contactEmail"),
            notes: formData.get("notes"),
          }
        : company
    );

    setCompanies(updatedCompanies);

    localStorage.setItem(
      "jobCompanies",
      JSON.stringify(updatedCompanies)
    );

    setEditingCompanyId(null);
    setShowCompanyModal(false);
  };

  const handleDeleteCompany = (id) => {
    const linkedApplications = applications.filter(
      (app) => String(app.companyId) === String(id)
    );

    if (linkedApplications.length > 0) {
      window.alert(
        `Cannot delete this company because ${linkedApplications.length} application(s) are linked to it.`
      );
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this company?"
    );

    if (!confirmDelete) return;

    const updatedCompanies = companies.filter(
      (company) => company.id !== id
    );

    setCompanies(updatedCompanies);

    localStorage.setItem(
      "jobCompanies",
      JSON.stringify(updatedCompanies)
    );
  };

  const openInterviewEditModal = (id) => {
    setEditingInterviewId(id);
    setShowInterviewModal(true);
  };

  const handleDeleteInterview = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this interview?"
    );

    if (!confirmDelete) return;

    const updatedInterviews = interviews.filter(
      (interview) => interview.id !== id
    );

    setInterviews(updatedInterviews);

    localStorage.setItem(
      "jobInterviews",
      JSON.stringify(updatedInterviews)
    );
  };

  const handleEditInterview = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const updatedInterviews = interviews.map((interview) =>
      interview.id === editingInterviewId
        ? {
            ...interview,
            company: formData.get("company"),
            jobTitle: formData.get("jobTitle"),
            applicationId: formData.get("applicationId")
              ? formData.get("applicationId")
              : null,
            date: formData.get("date"),
            time: formData.get("time"),
            type: formData.get("type"),
            location: formData.get("location"),
            status: formData.get("status"),
            notes: formData.get("notes"),
          }
        : interview
    );

    setInterviews(updatedInterviews);

    localStorage.setItem(
      "jobInterviews",
      JSON.stringify(updatedInterviews)
    );

    setEditingInterviewId(null);
    setShowInterviewModal(false);
  };

  const handleAddInterview = (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const newInterview = {
      id: Date.now(),
      company: formData.get("company"),
      jobTitle: formData.get("jobTitle"),
      applicationId: formData.get("applicationId")
        ? formData.get("applicationId")
        : null,
      date: formData.get("date"),
      time: formData.get("time"),
      type: formData.get("type"),
      location: formData.get("location"),
      status: formData.get("status"),
      notes: formData.get("notes"),
    };

    const updatedInterviews = [...interviews, newInterview];

    setInterviews(updatedInterviews);

    localStorage.setItem(
      "jobInterviews",
      JSON.stringify(updatedInterviews)
    );

    setShowInterviewModal(false);
  };

 const selectedInterview = interviews.find(
    (interview) => interview.id === editingInterviewId
  );

 return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <span>🚀</span>
          <h2>JobTrack Pro</h2>
        </div>


<nav className="sidebar-nav">
  {["Dashboard", "Applications", "Interviews", "Companies", "Settings"].map((section) => (
    <a
      href="#"
      key={section}
      className={`nav-link ${activeSection === section ? "active" : ""}`}
      onClick={(event) => {
        event.preventDefault();
        setActiveSection(section);
      }}
    >
      <span className="nav-icon" aria-hidden="true">
        {section === "Dashboard" ? "▦"
          : section === "Applications" ? "▤"
          : section === "Interviews" ? "◷"
          : section === "Companies" ? "▣"
          : "⚙"}
      </span>
      <span>{section}</span>
    </a>
  ))}
</nav>

        <div className="sidebar-footer">
          <p>Built by</p>
          <strong>Stephen Saitoti</strong>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activeSection}</h1>
            <p>Welcome back! Here's your job search overview.</p>
          </div>

          <button
            className="add-button"
           onClick={() => {
  setEditingId(null);
  setSelectedApplicationCompanyId("");
  setReturnToApplication(false);
  setShowModal(true);
}}
          >
            + Add Application
          </button>
        </header>

        {activeSection === "Dashboard" && (
          <>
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

<section className="intelligence-grid">
  <div className="stat-card intelligence-card">
    <p>Response Rate</p>
    <h2>{responseRate}%</h2>
    <span>{responseCount} applications received an outcome</span>
  </div>

  <div className="stat-card intelligence-card">
    <p>Interview Conversion</p>
    <h2>{interviewConversionRate}%</h2>
    <span>{interviewConversionCount} applications reached interview or offer</span>
  </div>

  <div className="stat-card intelligence-card">
    <p>Offer Conversion</p>
    <h2>{offerConversionRate}%</h2>
    <span>{offerCount} offers received</span>
  </div>
</section>

<section className="job-insights-section">
  <div className="section-header">
    <h2>Job Search Insights</h2>
    <p>Understand your job search performance and priorities.</p>
  </div>

  <div className="job-insights-grid">
    {jobSearchInsights.map((insight) => (
      <div className="stat-card job-insight-card" key={insight.title}>
        <p>{insight.title}</p>
        <h2>{insight.value}</h2>
        <span>{insight.description}</span>
      </div>
    ))}
  </div>
</section>

<section className="reminders-section">
  <div className="section-header">
    <div>
      <h2>Smart Application Reminders</h2>
      <p>Prioritized actions for your job search.</p>
    </div>
    <span className="reminder-count">
      {activeReminders.length} active
    </span>
  </div>

  {activeReminders.length === 0 ? (
    <p className="reminders-empty">
      You're all caught up. No active reminders.
    </p>
  ) : (
    <div className="reminder-list">
      {activeReminders.map((reminder) => (
        <article className="reminder-item" key={reminder.id}>
          <div className="reminder-content">
            <div className="reminder-heading">
              <span
                className={`reminder-priority priority-${reminder.priority.toLowerCase()}`}
              >
                {reminder.priority}
              </span>
              <span className="reminder-type">{reminder.type}</span>
            </div>

            <h3>{reminder.company}</h3>
            <p>{reminder.jobTitle}</p>
            <p>{reminder.message}</p>
            <small>Date: {reminder.date}</small>
          </div>

          <button
            type="button"
            className="dismiss-reminder-button"
            onClick={() => dismissReminder(reminder.id)}
          >
            Dismiss
          </button>
        </article>
      ))}
    </div>
  )}
</section>

<section className="follow-up-section">
  <div className="section-header">
    <h2>Smart Follow-up Management</h2>
    <p>Keep track of upcoming, overdue and completed follow-ups.</p>
  </div>

  <div className="follow-up-grid">
    <div className="follow-up-card">
      <h3>📅 Upcoming ({upcomingFollowUps.length})</h3>

      {upcomingFollowUps.length === 0 ? (
        <p>No upcoming follow-ups.</p>
      ) : (
        upcomingFollowUps.map((app) => (
          <div className="follow-up-item" key={app.id}>
            <h4>{app.company}</h4>
            <p>{app.jobTitle}</p>
            <p>Due: {app.followUpDate}</p>
            <button onClick={() => handleCompleteFollowUp(app.id)}>
              Mark Completed
            </button>
          </div>
        ))
      )}
    </div>

    <div className="follow-up-card">
      <h3>⚠️ Overdue ({overdueFollowUps.length})</h3>

      {overdueFollowUps.length === 0 ? (
        <p>No overdue follow-ups.</p>
      ) : (
        overdueFollowUps.map((app) => (
          <div className="follow-up-item" key={app.id}>
            <h4>{app.company}</h4>
            <p>{app.jobTitle}</p>
            <p>Due: {app.followUpDate}</p>
            <button onClick={() => handleCompleteFollowUp(app.id)}>
              Mark Completed
            </button>
          </div>
        ))
      )}
    </div>

    <div className="follow-up-card">
      <h3>✅ Completed ({completedFollowUps.length})</h3>

      {completedFollowUps.length === 0 ? (
        <p>No completed follow-ups yet.</p>
      ) : (
        completedFollowUps.map((app) => (
          <div className="follow-up-item" key={app.id}>
            <h4>{app.company}</h4>
            <p>{app.jobTitle}</p>
            <p>Scheduled: {app.followUpDate}</p>
            <p>Completed successfully</p>
          </div>
        ))
      )}
    </div>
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
          </>
        )}

        {activeSection === "Applications" && (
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
       {selectedApplication ? (
          <div className="application-details">
            <div className="section-header">
              <h2>Application Details</h2>
              <button
                type="button"
                className="view-button"
                onClick={() => setSelectedApplicationId(null)}
              >
                ← Back to Applications
              </button>
            </div>

            <div className="application-card">
              <div>
                <h3>{selectedApplication.jobTitle}</h3>
                <p>{selectedApplication.company}</p>
                <span>{selectedApplication.location}</span>
              </div>

              <div>
                <strong>{selectedApplication.status}</strong>
                <p>{selectedApplication.jobType}</p>
                <span>Applied: {selectedApplication.applicationDate}</span>
              </div>

              <div>
                <h3>Application Notes</h3>
                <p>{selectedApplication.notes || "No notes added."}</p>
              </div>
            </div>

            <div className="application-card">
              <div>
                <h3>Company Information</h3>
                <p>Industry: {selectedCompany?.industry || "Not available"}</p>
                <p>Location: {selectedCompany?.location || "Not available"}</p>
                <p>Contact: {selectedCompany?.contactPerson || "Not available"}</p>
                <p>Email: {selectedCompany?.contactEmail || "Not available"}</p>
                <p>
                  Website: {selectedCompany?.website ? (
                    <a href={selectedCompany.website} target="_blank" rel="noreferrer">
                      {selectedCompany.website}
                    </a>
                  ) : "Not available"}
                </p>
              </div>
            </div>

            <div className="application-card">
              <div>
                <h3>Application Status History</h3>

                {!selectedApplication.statusHistory ||
                selectedApplication.statusHistory.length === 0 ? (
                  <p>No status history available yet.</p>
                ) : (
                  <div className="status-history">
                    {[...selectedApplication.statusHistory]
                      .reverse()
                      .map((entry, index) => (
                        <div
                          className="status-history-item"
                          key={`${entry.date}-${index}`}
                        >
                          <strong>{entry.status}</strong>
                          <p>{new Date(entry.date).toLocaleString()}</p>
                        </div>
                      ))}
                  </div>
                )}

                <h3>Related Interviews</h3>

                {relatedInterviews.length === 0 ? (
                  <p>No interviews linked to this application yet.</p>
                ) : (
                  relatedInterviews.map((interview) => (
                    <div key={interview.id}>
                      <h4>{interview.jobTitle}</h4>
                      <p>{interview.date} at {interview.time}</p>
                      <p>{interview.type} · {interview.status}</p>
                      <p>{interview.location}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <button
              type="button"
              className="view-button"
              onClick={() => {
                setSelectedApplicationId(null);
                openEditModal(selectedApplication.id);
              }}
            >
              Edit Application
            </button>
          </div>
        ) : (
          <>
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
            onClick={() => setSelectedApplicationId(app.id)}
          >
            View Details
          </button>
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
          </>
        )}
        </section>
        )}

        {activeSection === "Interviews" && (
          <section className="interviews-section">
            <div className="section-header">
              <h2>Interview Management</h2>
              <button
                className="add-button"
                type="button"
                onClick={() => setShowInterviewModal(true)}
              >
                + Add Interview
              </button>
            </div>

            {interviews.length === 0 ? (
              <div className="empty-state">
                <h3>No interviews scheduled yet</h3>
                <p>Your upcoming interviews will appear here.</p>
              </div>
            ) : (
              <div className="interviews-list">
                {interviews.map((interview) => (
                  <div className="interview-card" key={interview.id}>
                    <h3>{interview.jobTitle}</h3>
                    <p>{interview.company}</p>
                    <span>{interview.date} at {interview.time}</span>
                    <p>{interview.type} · {interview.status}</p>
                    <div className="form-actions">
                      <button
                        type="button"
                        className="view-button"
                        onClick={() => openInterviewEditModal(interview.id)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => handleDeleteInterview(interview.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
        {activeSection === "Companies" && (
          <section className="companies-section">
            <div className="section-header">
              <h2>Company Management</h2>
              <button
                className="add-button"
                type="button"
                onClick={() => {
                  setEditingCompanyId(null);
                  setReturnToApplication(false);
                  setShowCompanyModal(true);
                }}
              >
                + Add Company
              </button>
            </div>

            {companies.length === 0 ? (
              <div className="empty-state">
                <h3>No companies added yet</h3>
                <p>Your saved companies will appear here.</p>
              </div>
            ) : (
              <div className="companies-list">
                {companies.map((company) => (
                  <div className="company-card" key={company.id}>
                    <h3>{company.name}</h3>
                    <p>{company.industry}</p>
                    <span>{company.location}</span>
                    <div className="form-actions">
                      <button
                        type="button"
                        className="view-button"
                        onClick={() => openCompanyEditModal(company.id)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete-button"
                        onClick={() => handleDeleteCompany(company.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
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
<select
  name="companyId"
  value={selectedApplicationCompanyId}
  onChange={(event) => setSelectedApplicationCompanyId(event.target.value)}
  required
>
  <option value="">Select a company</option>

  {companies.map((company) => (
    <option key={company.id} value={String(company.id)}>
      {company.name}
    </option>
  ))}

  {(() => {
    const app = applications.find((item) => item.id === editingId);
    const isLinked = companies.some(
      (company) => String(company.id) === String(app?.companyId)
    );

    return app?.company && !isLinked ? (
      <option value={`legacy:${app.company}`}>
        {app.company} (not in Companies)
      </option>
    ) : null;
  })()}
</select>

<button
  type="button"
  className="view-button"
  onClick={() => {
    setEditingCompanyId(null);
    setReturnToApplication(true);
    setShowCompanyModal(true);
  }}
>
  + Add New Company
</button>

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

<label>Follow-up Date</label>
<input
  type="date"
  name="followUpDate"
  defaultValue={applications.find((app) => app.id === editingId)?.followUpDate || ""}
/>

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

      {showInterviewModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editingInterviewId !== null ? "Edit Interview" : "Schedule New Interview"}</h2>
            <p>{editingInterviewId !== null ? "Update your interview details." : "Enter the details of your upcoming interview."}</p>

            <form className="application-form" onSubmit={editingInterviewId !== null ? handleEditInterview : handleAddInterview}>
              <label>Company Name</label>
              <input
                type="text"
                name="company"
                defaultValue={selectedInterview?.company || ""}
                placeholder="e.g. Safaricom"
                required
              />

              <label>Job Title</label>
              <input
                type="text"
                name="jobTitle"
                defaultValue={selectedInterview?.jobTitle || ""}
                placeholder="e.g. SOC Analyst"
                required
              />

              <label>Link to Job Application (Optional)</label>
              <select
                name="applicationId"
                defaultValue={selectedInterview?.applicationId ?? ""}
              >
                <option value="">Not linked to an application</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.jobTitle} — {app.company}
                  </option>
                ))}
              </select>

              <label>Interview Date</label>
              <input type="date" name="date" defaultValue={selectedInterview?.date || ""} required />

              <label>Interview Time</label>
              <input type="time" name="time" defaultValue={selectedInterview?.time || ""} required />

              <label>Interview Type</label>
              <select name="type" defaultValue={selectedInterview?.type || "Online"}>
                <option>Online</option>
                <option>Phone</option>
                <option>In-person</option>
              </select>

              <label>Location or Meeting Link</label>
              <input
                type="text"
                name="location"
                defaultValue={selectedInterview?.location || ""}
                placeholder="Enter office location or meeting link"
              />

              <label>Interview Status</label>
              <select name="status" defaultValue={selectedInterview?.status || "Scheduled"}>
                <option>Scheduled</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>

              <label>Notes</label>
              <textarea
                name="notes"
                defaultValue={selectedInterview?.notes || ""}
                placeholder="Add preparation notes or important details..."
              />

              <div className="form-actions">
                <button
                  type="button"
                  className="view-button"
                  onClick={() => {
                    setShowInterviewModal(false);
                    setEditingInterviewId(null);
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="add-button">
                  {editingInterviewId !== null ? "Update Interview" : "Save Interview"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showCompanyModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editingCompanyId !== null ? "Edit Company" : "Add New Company"}</h2>
            <p>
              {editingCompanyId !== null
                ? "Update the details of this company."
                : "Enter the details of the company you want to track."}
            </p>

            <form
              className="application-form"
              onSubmit={editingCompanyId !== null ? handleEditCompany : handleAddCompany}
            >
              <label>Company Name</label>
              <input
                type="text"
                name="name"
                placeholder="e.g. Safaricom"
                defaultValue={companies.find((company) => company.id === editingCompanyId)?.name || ""}
                required
              />

              <label>Industry</label>
              <input
                type="text"
                name="industry"
                placeholder="e.g. Telecommunications"
                defaultValue={companies.find((company) => company.id === editingCompanyId)?.industry || ""}
              />

              <label>Website</label>
              <input
                type="url"
                name="website"
                placeholder="https://example.com"
                defaultValue={companies.find((company) => company.id === editingCompanyId)?.website || ""}
              />

              <label>Location</label>
              <input
                type="text"
                name="location"
                placeholder="e.g. Nairobi, Kenya"
                defaultValue={companies.find((company) => company.id === editingCompanyId)?.location || ""}
              />

              <label>Contact Person</label>
              <input
                type="text"
                name="contactPerson"
                placeholder="Contact person's name"
                defaultValue={companies.find((company) => company.id === editingCompanyId)?.contactPerson || ""}
              />

              <label>Contact Email</label>
              <input
                type="email"
                name="contactEmail"
                placeholder="contact@example.com"
                defaultValue={companies.find((company) => company.id === editingCompanyId)?.contactEmail || ""}
              />

              <label>Notes</label>
              <textarea
                name="notes"
                placeholder="Add company details or notes..."
                defaultValue={companies.find((company) => company.id === editingCompanyId)?.notes || ""}
              />

              <div className="form-actions">
                <button
                  type="button"
                  className="view-button"
                  onClick={() => {
                    setShowCompanyModal(false);
                    setEditingCompanyId(null);
                    setReturnToApplication(false);
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="add-button">
                  {editingCompanyId !== null ? "Update Company" : "Save Company"}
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
