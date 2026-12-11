
import { supabase } from "./supabase";

export const loadUserData = async () => {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error("No authenticated user found.");
  }

  const [
    companiesResult,
    applicationsResult,
    interviewsResult,
    activitiesResult,
    remindersResult,
  ] = await Promise.all([
    supabase.from("companies").select("*"),
    supabase.from("applications").select("*"),
    supabase.from("interviews").select("*"),
    supabase.from("activities").select("*"),
    supabase.from("reminder_dismissals").select("*"),
  ]);

  const results = [
    companiesResult,
    applicationsResult,
    interviewsResult,
    activitiesResult,
    remindersResult,
  ];

  const failedQuery = results.find((result) => result.error);

  if (failedQuery) {
    throw failedQuery.error;
  }

  const companies = companiesResult.data.map((company) => ({
    id: company.id,
    name: company.name,
    industry: company.industry,
    website: company.website,
    location: company.location,
    contactPerson: company.contact_person,
    contactEmail: company.contact_email,
    notes: company.notes,
  }));

  const applications = applicationsResult.data.map((app) => ({
    id: app.id,
    companyId: app.company_id,
    company: app.company,
    jobTitle: app.job_title,
    location: app.location,
    jobType: app.job_type,
    applicationDate: app.application_date,
    followUpDate: app.follow_up_date,
    followUpStatus: app.follow_up_status,
    status: app.status,
    statusHistory: app.status_history || [],
    notes: app.notes,
  }));

  const interviews = interviewsResult.data.map((interview) => ({
    id: interview.id,
    company: interview.company,
    jobTitle: interview.job_title,
    applicationId: interview.application_id,
    date: interview.date,
    time: interview.time,
    type: interview.type,
    location: interview.location,
    status: interview.status,
    notes: interview.notes,
  }));

  const activities = activitiesResult.data.map((activity) => ({
    id: activity.id,
    type: activity.type,
    company: activity.company,
    jobTitle: activity.job_title,
    details: activity.details,
    timestamp: activity.activity_timestamp,
  }));

  const dismissedReminders = remindersResult.data.map(
    (reminder) => reminder.reminder_key
  );

  return {
    user,
    companies,
    applications,
    interviews,
    activities,
    dismissedReminders,
  };
};
