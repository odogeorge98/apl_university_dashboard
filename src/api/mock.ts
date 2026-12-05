import type {
  RegistryOverview, GraduationNyscData, IntegrationsData, ModuleData, OverviewData, RolesData, StudentDetail, StudentSummary,
} from "./types";

export const overviewMock: OverviewData = {
  institution: { name: "Ìmọ University", domain: "imo.apl.ng", location: "Ibadan, Oyo", session: "2025/26", term: "First semester" },
  admin: { name: "Oluwaseun Bello", role: "Institution Admin" },
  asOf: "27 Oct 2026",
  termStatus: { session: "2025/26", term: "First semester", phase: "Results publication & review · Active", windowNote: "Submission window closes 6 Nov" },
  stats: {
    activeStudents: { value: 4820, faculties: 5, departments: 18 },
    publishedBatches: { published: 24, total: 28 },
    openRequests: { value: 12, records: 8, transcripts: 4 },
    nyscReview: { value: 24, cohort: "2024/25 graduating cohort" },
  },
  quickActions: [
    { id: "roster", title: "Upload student roster", hint: "Bulk import · CSV supported", to: "/portal/students" },
    { id: "results", title: "Review results", hint: "4 batches awaiting sign-off", to: "/portal/results" },
    { id: "admission", title: "Upload admission list", hint: "New intake · Batch C pending", to: "/portal/admissions" },
    { id: "nysc", title: "Manage NYSC list", hint: "24 records under review", to: "/portal/graduation" },
  ],
  cgpaTrend: [
    { session: "2022/23", value: 3.12 },
    { session: "2023/24", value: 3.26 },
    { session: "2024/25", value: 3.34 },
    { session: "2025/26", value: 3.42 },
  ],
  passRate: 81,
  calendar: [
    { id: "c1", title: "Result submission window", meta: "27 Oct – 6 Nov · Academic office", status: "Open", tone: "green" },
    { id: "c2", title: "Department review closes", meta: "10 Nov · HOD approval", status: "Upcoming", tone: "amber" },
    { id: "c3", title: "Senate results meeting", meta: "16 Nov · Registry", status: "Upcoming", tone: "purple" },
  ],
  institutionCgpa: { session: "2025/26", value: 3.42, max: 5 },
  reviewQueue: [
    { id: "q1", item: "CSC 301 · Result batch", owner: "Computer Science", received: "27 Oct · 09:18", status: "HOD review", tone: "purple", action: "Review batch →", to: "/portal/results", dot: "purple" },
    { id: "q2", item: "Graduation review · 2025/26", owner: "Registry", received: "26 Oct · 14:32", status: "Pending checks", tone: "amber", action: "Open list →", to: "/portal/graduation", dot: "amber" },
    { id: "q3", item: "Transcript · APL-TR-0084", owner: "Registry", received: "26 Oct · 12:06", status: "Processing", tone: "blue", action: "View request →", to: "/portal/results", dot: "blue" },
    { id: "q4", item: "Admission list · Batch B", owner: "Admissions", received: "27 Oct · 09:32", status: "3 invalid rows", tone: "red", action: "View errors →", to: "/portal/admissions", dot: "red" },
  ],
  facultyPerformance: [
    { name: "Business", passRate: 88, tone: "purple" },
    { name: "Science", passRate: 82, tone: "blue" },
    { name: "Education", passRate: 77, tone: "amber" },
    { name: "Engineering", passRate: 74, tone: "green" },
    { name: "Arts", passRate: 68, tone: "red" },
  ],
  activity: [
    { id: "a1", title: "First semester results published", meta: "Registry · 24 course batches", at: "26 Oct 2026 · 16:20", icon: "doc", tone: "purple" },
    { id: "a2", title: "Student contact correction recorded", meta: "MIS / ICT · Student notified", at: "27 Oct 2026 · 13:42", icon: "user", tone: "green" },
    { id: "a3", title: "Library research skills session announced", meta: "Communication office", at: "25 Oct 2026 · 10:00", icon: "bell", tone: "amber" },
    { id: "a4", title: "Admission list Batch B uploaded", meta: "Admissions · 3 rows flagged for review", at: "27 Oct 2026 · 09:32", icon: "upload", tone: "blue" },
  ],
  departmentReport: [
    { department: "Computer Science", students: 642, meanCgpa: 3.58, passRate: 83, tone: "purple", top: true },
    { department: "Business Administration", students: 584, meanCgpa: 3.49, passRate: 88, tone: "amber" },
    { department: "Mathematics", students: 318, meanCgpa: 3.31, passRate: 78, tone: "blue" },
    { department: "Education", students: 396, meanCgpa: 3.36, passRate: 77, tone: "green" },
    { department: "Physics", students: 286, meanCgpa: 3.12, passRate: 68, tone: "red" },
  ],
};

/* ------------------------------------------------------------------ Students */
export const studentsMock: StudentSummary[] = [
  { id: "csc-24-001", name: "Amina Yusuf", matric: "CSC/24/001", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 4.13, standing: "Good standing", status: "active" },
  { id: "csc-24-002", name: "David Okafor", matric: "CSC/24/002", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 3.82, standing: "Good standing", status: "active" },
  { id: "csc-24-003", name: "Emeka Obi", matric: "CSC/24/003", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 3.25, standing: "Good standing", status: "active" },
  { id: "csc-24-004", name: "Kemi Adebayo", matric: "CSC/24/004", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 4.56, standing: "Honours track", status: "active" },
  { id: "csc-24-005", name: "Halima Bello", matric: "CSC/24/005", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 3.64, standing: "Good standing", status: "active" },
  { id: "csc-24-006", name: "Tunde Alabi", matric: "CSC/24/006", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 2.91, standing: "Good standing", status: "active" },
  { id: "csc-24-007", name: "Chika Ude", matric: "CSC/24/007", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 3.76, standing: "Good standing", status: "active" },
  { id: "csc-24-008", name: "Sadiq Ahmed", matric: "CSC/24/008", programme: "B.Sc. Computer Science", level: 200, faculty: "Science", department: "Computer Science", cgpa: 0.92, standing: "Academic probation", status: "active" },
  { id: "bus-23-044", name: "Tunde Adebayo", matric: "BUS/23/044", programme: "B.Sc. Business Administration", level: 300, faculty: "Business", department: "Business Administration", cgpa: 3.71, standing: "Good standing", status: "active" },
  { id: "mth-24-012", name: "Ngozi Eze", matric: "MTH/24/012", programme: "B.Sc. Mathematics", level: 200, faculty: "Science", department: "Mathematics", cgpa: 3.34, standing: "Good standing", status: "active" },
  { id: "edu-22-031", name: "Ibrahim Lawal", matric: "EDU/22/031", programme: "B.Ed. Educational Management", level: 400, faculty: "Education", department: "Education", cgpa: 3.02, standing: "Good standing", status: "active" },
  { id: "phy-23-009", name: "Funke Ajayi", matric: "PHY/23/009", programme: "B.Sc. Physics", level: 300, faculty: "Science", department: "Physics", cgpa: 2.88, standing: "Good standing", status: "active" },
  { id: "csc-26-101", name: "Zainab Musa", matric: "CSC/26/101", programme: "B.Sc. Computer Science", level: 100, faculty: "Science", department: "Computer Science", cgpa: 0, standing: "Pending enrolment", status: "pending" },
  { id: "bus-26-102", name: "Obinna Nwafor", matric: "BUS/26/102", programme: "B.Sc. Business Administration", level: 100, faculty: "Business", department: "Business Administration", cgpa: 0, standing: "Pending enrolment", status: "pending" },
  { id: "mth-26-103", name: "Adaeze Okoro", matric: "MTH/26/103", programme: "B.Sc. Mathematics", level: 100, faculty: "Science", department: "Mathematics", cgpa: 0, standing: "Pending enrolment", status: "pending" },
  { id: "csc-21-021", name: "Chinonso Nwosu", matric: "CSC/21/021", programme: "B.Sc. Computer Science", level: 500, faculty: "Science", department: "Computer Science", cgpa: 4.24, standing: "Graduated", status: "graduated" },
  { id: "bus-21-013", name: "Rukayat Adeyemi", matric: "BUS/21/013", programme: "B.Sc. Business Administration", level: 400, faculty: "Business", department: "Business Administration", cgpa: 3.78, standing: "Graduated", status: "graduated" },
];

export const registryMock: RegistryOverview = {
  stats: { active: 4820, department: { name: "Computer Science", count: 642 }, pending: 117, requests: 8 },
  departments: ["All departments", "Computer Science", "Business Administration", "Mathematics", "Education", "Physics"],
  levels: [100, 200, 300, 400, 500],
  imports: [
    { id: "i1", file: "student-roster-2025.xlsx", detail: "4,820 confirmed student rows · Last validated 12 Sep" },
    { id: "i2", file: "Admission Batch A · 2026/27", detail: "117 pending-enrolment records · Separate from active roster" },
  ],
  policy: { title: "MIS / ICT manages identity and contact fields", body: "Student photo, name and contact corrections require identity verification and a before-and-after audit record. Academic placement is managed by authorized Registry staff." },
};

const aminaDetail: StudentDetail = {
  id: "csc-24-001",
  photo: "/images/amina-yusuf.jpg",
  name: "Amina Yusuf",
  matric: "CSC/24/001",
  programme: "B.Sc. Computer Science",
  faculty: "Faculty of Science",
  level: 200,
  badges: [
    { label: "Active student", tone: "green" },
    { label: "Good academic standing", tone: "purple" },
    { label: "2024 entry cohort", tone: "grey" },
  ],
  cgpa: { value: 4.13, points: 198, credits: 48 },
  gpa: { value: 4.33, points: 78, credits: 18 },
  creditsEarned: { earned: 48, total: 144 },
  nysc: { label: "Not eligible", hint: "Graduation not confirmed" },
  profile: [
    { field: "Matriculation number", value: "CSC/24/001" },
    { field: "Date of birth", value: "18 February 2006" },
    { field: "Institution email", value: "amina.yusuf@student.imo.edu.ng" },
    { field: "Phone number", value: "+234 803 555 4821" },
    { field: "Entry mode", value: "UTME · 2024/25" },
    { field: "Programme duration", value: "4 years · 144 credit units" },
  ],
  guardian: { name: "Mrs. Zainab Yusuf", relation: "Parent / Guardian · Authorized link", note: "Profile changes notify Amina and this linked guardian.", access: "Ward academic access only" },
  activity: [
    { id: "r1", title: "Phone number corrected", meta: "Sola Olatunji · MIS / ICT · 27 Oct, 13:42", tone: "amber" },
    { id: "r2", title: "Semester results published", meta: "Registry · 26 Oct, 16:20", tone: "purple" },
    { id: "r3", title: "Transcript request submitted", meta: "APL-TR-0084 · 26 Oct, 12:06", tone: "green" },
  ],
  results: [
    { course: "CSC 201 · Data structures", credits: 3, score: 78, grade: "A" },
    { course: "CSC 203 · Digital logic", credits: 3, score: 68, grade: "B" },
    { course: "MTH 201 · Linear algebra", credits: 3, score: 72, grade: "A" },
    { course: "STA 201 · Probability I", credits: 3, score: 65, grade: "B" },
    { course: "GST 201 · Nigerian peoples & culture", credits: 3, score: 58, grade: "C" },
    { course: "CSC 205 · Computer architecture", credits: 3, score: 75, grade: "A" },
  ],
  registration: [
    { course: "CSC 201 · Data structures", credits: 3, status: "Registered" },
    { course: "CSC 203 · Digital logic", credits: 3, status: "Registered" },
    { course: "CSC 205 · Computer architecture", credits: 3, status: "Registered" },
    { course: "MTH 201 · Linear algebra", credits: 3, status: "Registered" },
    { course: "STA 201 · Probability I", credits: 3, status: "Registered" },
    { course: "GST 201 · Nigerian peoples & culture", credits: 3, status: "Registered" },
  ],
  documents: [
    { name: "Admission letter", type: "PDF", date: "12 Sep 2024" },
    { name: "O'level result verification", type: "PDF", date: "14 Sep 2024" },
    { name: "Transcript request · APL-TR-0084", type: "Request", date: "26 Oct 2026" },
  ],
  changeHistory: [
    { field: "Phone number", from: "+234 803 555 4812", to: "+234 803 555 4821", by: "Sola Olatunji · MIS / ICT", at: "27 Oct 2026 · 13:42" },
    { field: "Institution email", from: "—", to: "amina.yusuf@student.imo.edu.ng", by: "System · Onboarding", at: "12 Sep 2024 · 10:05" },
  ],
};

export const studentDetailsMock: Record<string, StudentDetail> = { [aminaDetail.id]: aminaDetail };

/** Builds a plausible detail record for any student in the list that has no dedicated mock. */
export function buildStudentDetail(s: StudentSummary): StudentDetail {
  const base = structuredClone(aminaDetail);
  return {
    ...base,
    id: s.id,
    name: s.name,
    matric: s.matric,
    programme: s.programme,
    faculty: `Faculty of ${s.faculty}`,
    level: s.level,
    badges: [
      { label: s.status === "active" ? "Active student" : s.status === "pending" ? "Pending enrolment" : "Graduated", tone: s.status === "active" ? "green" : s.status === "pending" ? "amber" : "blue" },
      { label: s.cgpa >= 3.5 ? "Good academic standing" : "Standard standing", tone: "purple" },
      { label: `20${s.matric.split("/")[1]} entry cohort`, tone: "grey" },
    ],
    cgpa: { value: s.cgpa, points: Math.round(s.cgpa * 48), credits: 48 },
    nysc: s.status === "graduated" ? { label: "Eligible · Review", hint: "Listed · CGPA ≥ 2.00" } : base.nysc,
    profile: base.profile.map((p) => (p.field === "Matriculation number" ? { ...p, value: s.matric } : p.field === "Institution email" ? { ...p, value: `${s.name.toLowerCase().replace(/\s+/g, ".")}@student.imo.edu.ng` } : p)),
    changeHistory: [],
    activity: base.activity.slice(1),
  };
}

/* ------------------------------------------------------- Graduation & NYSC */
export const graduationNyscMock: GraduationNyscData = {
  cohort: "2024/25",
  stats: { cohort: 24, submitted: 18, eligible: 16, attention: 8, unlisted: 6, belowThreshold: 2 },
  banner: {
    title: "Graduation list confirmed · NYSC list awaits verification",
    body: "The 24-student graduation list was confirmed on 25 October. NYSC eligibility is provisional until list validation and platform verification are complete.",
  },
  records: [
    { id: "g1", name: "Chinonso Nwosu", matric: "CSC/21/021", cgpa: 4.24, graduation: "Confirmed", listed: true, state: "eligible" },
    { id: "g2", name: "Rukayat Adeyemi", matric: "BUS/21/013", cgpa: 3.78, graduation: "Confirmed", listed: true, state: "eligible" },
    { id: "g3", name: "Uche Eze", matric: "MTH/21/018", cgpa: 2.0, graduation: "Confirmed", listed: true, state: "eligible" },
    { id: "g4", name: "Daniel James", matric: "PHY/21/009", cgpa: 1.82, graduation: "Confirmed", listed: true, state: "below" },
    { id: "g5", name: "Maryam Sani", matric: "EDU/21/011", cgpa: 1.94, graduation: "Confirmed", listed: true, state: "below" },
    { id: "g6", name: "Tobi Bakare", matric: "CSC/21/032", cgpa: 3.12, graduation: "Confirmed", listed: false, state: "missing" },
  ],
  graduationReview: [
    { id: "r1", name: "Chinonso Nwosu", matric: "CSC/21/021", programme: "B.Sc. Computer Science", cgpa: 4.24, clearance: "Cleared", tone: "green" },
    { id: "r2", name: "Rukayat Adeyemi", matric: "BUS/21/013", programme: "B.Sc. Business Administration", cgpa: 3.78, clearance: "Cleared", tone: "green" },
    { id: "r3", name: "Uche Eze", matric: "MTH/21/018", programme: "B.Sc. Mathematics", cgpa: 2.0, clearance: "Cleared", tone: "green" },
    { id: "r4", name: "Daniel James", matric: "PHY/21/009", programme: "B.Sc. Physics", cgpa: 1.82, clearance: "Registry check", tone: "amber" },
    { id: "r5", name: "Maryam Sani", matric: "EDU/21/011", programme: "B.Ed. Educational Management", cgpa: 1.94, clearance: "Registry check", tone: "amber" },
    { id: "r6", name: "Tobi Bakare", matric: "CSC/21/032", programme: "B.Sc. Computer Science", cgpa: 3.12, clearance: "Cleared", tone: "green" },
  ],
  verificationHistory: [
    { id: "v1", list: "2023/24 NYSC list", submittedBy: "Registry · A. Okoye", at: "14 Nov 2025 · 11:20", status: "Verified", tone: "green", note: "All 21 rows matched confirmed graduates." },
    { id: "v2", list: "2022/23 NYSC list", submittedBy: "Registry · A. Okoye", at: "09 Nov 2024 · 15:02", status: "Verified", tone: "green", note: "2 rows corrected before verification." },
    { id: "v3", list: "2024/25 NYSC list", submittedBy: "Registry · A. Okoye", at: "26 Oct 2026 · 10:14", status: "Draft", tone: "amber", note: "6 graduates not yet listed. Not submitted." },
  ],
  validations: [
    { title: "Matriculation match", body: "Each row must match a confirmed graduate in this institution." },
    { title: "Programme and graduation session", body: "Must agree with the confirmed graduation list." },
    { title: "Date of birth and state of origin", body: "Validated with institutional records; no automatic external submission." },
  ],
};

/* ------------------------------------------------------------ Integrations */
export const integrationsMock: IntegrationsData = {
  banner: {
    title: "No external integrations are connected",
    body: "These are user-requested UI proposals, not deployed connectors. Provider choice, data mapping, permissions and technical contracts must be agreed before activation.",
  },
  categories: [
    { id: "payment", title: "Payment collection", icon: "wallet", summary: "Fee collection and reconciliation proposal. No payment provider has been selected.", finance: "bursar@imo.example.edu.ng", scope: "Institution fee ledger only" },
    { id: "messaging", title: "Email & SMS delivery", icon: "mail", summary: "Notification configuration proposal. No delivery service is enabled.", finance: "ict@imo.example.edu.ng", scope: "Institution notices only" },
    { id: "learning", title: "Learning resources", icon: "book", summary: "Resource catalog is documented; an external learning platform connection is not.", finance: "library@imo.example.edu.ng", scope: "Published resource catalog only" },
  ],
  checklist: [
    { id: "k1", requirement: "Technical contract", owner: "Institution + platform", state: "Not agreed", tone: "red", done: false },
    { id: "k2", requirement: "Data and permission scope", owner: "Institution administrator", state: "Needs review", tone: "amber", done: false },
    { id: "k3", requirement: "Provider credentials", owner: "Authorized technical team", state: "Not supplied", tone: "grey", done: false },
    { id: "k4", requirement: "Sandbox validation", owner: "Technical team", state: "Not started", tone: "grey", done: false },
    { id: "k5", requirement: "Institution approval", owner: "Institution administrator", state: "Not requested", tone: "grey", done: false },
  ],
};

/* ------------------------------------------------------------------- Roles */
export const rolesMock: RolesData = {
  rows: [
    { role: "Institution Admin", scope: "Own institution", records: "Academic manage", results: "Publish", finance: "By explicit grant", approval: "Institution", group: "staff" },
    { role: "MIS / ICT", scope: "Own institution", records: "Identity / contact edit", results: "View", finance: "—", approval: "—", group: "staff" },
    { role: "Registrar", scope: "Own institution", records: "Academic manage", results: "Publish", finance: "—", approval: "Registry", group: "staff" },
    { role: "Lecturer", scope: "Assigned courses only", records: "Roster view", results: "Draft & submit", finance: "—", approval: "—", group: "staff" },
    { role: "HOD", scope: "Own department only", records: "View", results: "Review", finance: "—", approval: "Department", group: "staff" },
    { role: "Finance Officer", scope: "Own institution · Finance", records: "Billing identity view", results: "—", finance: "Manage", approval: "Finance only", group: "staff" },
    { role: "Admissions Officer", scope: "Own institution · Intake", records: "Admissions manage", results: "—", finance: "—", approval: "Admission list", group: "staff" },
    { role: "Student", scope: "Own record only", records: "View", results: "Published view", finance: "Own ledger view", approval: "—", group: "learner" },
    { role: "Parent / Guardian", scope: "Authorized linked wards", records: "Ward summary view", results: "Ward published view", finance: "—", approval: "—", group: "learner" },
    { role: "Auditor", scope: "Own institution · Read-only", records: "View", results: "View", finance: "By explicit grant", approval: "—", group: "audit" },
  ],
  users: [
    { id: "u1", name: "Dr. Chidi Okonkwo", role: "Lecturer", scope: "Ìmọ University · CSC 301, CSC 305 only" },
    { id: "u2", name: "Prof. Adaeze Obi", role: "HOD", scope: "Ìmọ University · Computer Science only" },
    { id: "u3", name: "Sola Olatunji", role: "MIS / ICT", scope: "Ìmọ University · Identity and contact records" },
    { id: "u4", name: "Bisi Adekunle", role: "Finance Officer", scope: "Ìmọ University · Finance" },
  ],
  governance: [
    { title: "Student profiles", body: "Identity, photo and contacts are maintained by MIS / ICT.", tone: "grey" },
    { title: "Platform Super Admin", body: "Approves institutions and inspects platform events; cannot directly edit tenant records.", tone: "grey" },
    { title: "Proposed detailed staff roles", body: "Lecturer, HOD, Finance and Admissions permission recipes require implementation validation.", tone: "amber" },
  ],
};

/* ---------------------------------------------------- Generic module pages */
const p = (label: string, tone: "purple" | "amber" | "blue" | "red" | "green" | "grey") => ({ label, tone });

export const moduleMocks: Record<string, ModuleData> = {
  admissions: {
    stats: [{ label: "Admission lists", value: "3", hint: "Batches A–C" }, { label: "Admitted", value: "1,240", hint: "2025/26 intake" }, { label: "Invalid rows", value: "3", hint: "Batch B" }, { label: "Pending review", value: "1", hint: "Batch C" }],
    columns: [{ key: "batch", label: "Batch", kind: "strong" }, { key: "programme", label: "Scope" }, { key: "uploaded", label: "Uploaded" }, { key: "rows", label: "Rows", kind: "num" }, { key: "status", label: "Status", kind: "pill" }],
    rows: [
      { batch: "Batch A", programme: "All programmes", uploaded: "12 Sep · 10:05", rows: 620, status: p("Approved", "green") },
      { batch: "Batch B", programme: "Science · Engineering", uploaded: "27 Oct · 09:32", rows: 410, status: p("3 invalid rows", "red") },
      { batch: "Batch C", programme: "Business · Arts", uploaded: "Not uploaded", rows: 210, status: p("Pending", "amber") },
    ],
  },
  faculties: {
    stats: [{ label: "Faculties", value: "5" }, { label: "Departments", value: "18" }, { label: "Students", value: "4,820" }, { label: "Pass rate", value: "81%" }],
    columns: [{ key: "name", label: "Faculty", kind: "strong" }, { key: "dean", label: "Dean" }, { key: "depts", label: "Departments", kind: "num" }, { key: "students", label: "Students", kind: "num" }, { key: "pass", label: "Pass rate", kind: "pill" }],
    rows: [
      { name: "Business", dean: "Prof. N. Ibe", depts: 3, students: 1120, pass: p("88%", "green") },
      { name: "Science", dean: "Prof. A. Obi", depts: 5, students: 1480, pass: p("82%", "green") },
      { name: "Education", dean: "Prof. M. Sule", depts: 3, students: 760, pass: p("77%", "amber") },
      { name: "Engineering", dean: "Prof. T. Balogun", depts: 4, students: 940, pass: p("74%", "amber") },
      { name: "Arts", dean: "Prof. F. Danjuma", depts: 3, students: 520, pass: p("68%", "red") },
    ],
  },
  departments: {
    stats: [{ label: "Departments", value: "18" }, { label: "HODs assigned", value: "17" }, { label: "Vacant HOD", value: "1" }, { label: "Open batches", value: "4" }],
    columns: [{ key: "name", label: "Department", kind: "strong" }, { key: "faculty", label: "Faculty" }, { key: "hod", label: "HOD" }, { key: "students", label: "Students", kind: "num" }, { key: "status", label: "Result review", kind: "pill" }],
    rows: [
      { name: "Computer Science", faculty: "Science", hod: "Prof. Adaeze Obi", students: 642, status: p("HOD review", "purple") },
      { name: "Business Administration", faculty: "Business", hod: "Dr. K. Anozie", students: 584, status: p("Approved", "green") },
      { name: "Mathematics", faculty: "Science", hod: "Dr. L. Garba", students: 318, status: p("Approved", "green") },
      { name: "Education", faculty: "Education", hod: "Dr. R. Musa", students: 396, status: p("Submitted", "blue") },
      { name: "Physics", faculty: "Science", hod: "Vacant", students: 286, status: p("Returned", "red") },
    ],
  },
  programmes: {
    stats: [{ label: "Programmes", value: "42" }, { label: "Undergraduate", value: "36" }, { label: "Postgraduate", value: "6" }, { label: "Accredited", value: "40" }],
    columns: [{ key: "name", label: "Programme", kind: "strong" }, { key: "dept", label: "Department" }, { key: "duration", label: "Duration" }, { key: "credits", label: "Credit units", kind: "num" }, { key: "status", label: "Accreditation", kind: "pill" }],
    rows: [
      { name: "B.Sc. Computer Science", dept: "Computer Science", duration: "4 years", credits: 144, status: p("Accredited", "green") },
      { name: "B.Sc. Business Administration", dept: "Business Administration", duration: "4 years", credits: 144, status: p("Accredited", "green") },
      { name: "B.Sc. Mathematics", dept: "Mathematics", duration: "4 years", credits: 140, status: p("Accredited", "green") },
      { name: "B.Ed. Educational Management", dept: "Education", duration: "4 years", credits: 138, status: p("Interim", "amber") },
    ],
  },
  courses: {
    stats: [{ label: "Active courses", value: "386" }, { label: "Result batches", value: "28" }, { label: "Published", value: "24" }, { label: "Awaiting", value: "4" }],
    columns: [{ key: "code", label: "Code", kind: "strong" }, { key: "title", label: "Title" }, { key: "dept", label: "Department" }, { key: "credits", label: "Credits", kind: "num" }, { key: "status", label: "Batch status", kind: "pill" }],
    rows: [
      { code: "CSC 201", title: "Data structures", dept: "Computer Science", credits: 3, status: p("Published", "green") },
      { code: "CSC 301", title: "Operating systems", dept: "Computer Science", credits: 3, status: p("HOD review", "purple") },
      { code: "MTH 201", title: "Linear algebra", dept: "Mathematics", credits: 3, status: p("Published", "green") },
      { code: "STA 201", title: "Probability I", dept: "Mathematics", credits: 3, status: p("Published", "green") },
      { code: "GST 201", title: "Nigerian peoples & culture", dept: "General Studies", credits: 2, status: p("Published", "green") },
    ],
  },
  registration: {
    stats: [{ label: "Registered", value: "4,512", hint: "94% of active" }, { label: "Pending", value: "308" }, { label: "Late registration", value: "46" }, { label: "Window", value: "Closed", hint: "Closed 13 Oct" }],
    columns: [{ key: "faculty", label: "Faculty", kind: "strong" }, { key: "registered", label: "Registered", kind: "num" }, { key: "pending", label: "Pending", kind: "num" }, { key: "late", label: "Late", kind: "num" }, { key: "status", label: "Status", kind: "pill" }],
    rows: [
      { faculty: "Business", registered: 1071, pending: 49, late: 8, status: p("96% complete", "green") },
      { faculty: "Science", registered: 1390, pending: 90, late: 14, status: p("94% complete", "green") },
      { faculty: "Education", registered: 702, pending: 58, late: 9, status: p("92% complete", "amber") },
      { faculty: "Engineering", registered: 880, pending: 60, late: 10, status: p("94% complete", "green") },
      { faculty: "Arts", registered: 469, pending: 51, late: 5, status: p("90% complete", "amber") },
    ],
  },
  lecturers: {
    stats: [{ label: "Lecturers", value: "312" }, { label: "Active this term", value: "286" }, { label: "Result drafts open", value: "9" }, { label: "Submitted", value: "28" }],
    columns: [{ key: "name", label: "Lecturer", kind: "strong" }, { key: "dept", label: "Department" }, { key: "courses", label: "Assigned courses" }, { key: "status", label: "Result status", kind: "pill" }],
    rows: [
      { name: "Dr. Chidi Okonkwo", dept: "Computer Science", courses: "CSC 301, CSC 305", status: p("Submitted", "green") },
      { name: "Dr. Halima Garba", dept: "Mathematics", courses: "MTH 201, MTH 205", status: p("Draft", "amber") },
      { name: "Mr. Emeka Obi", dept: "Business Administration", courses: "BUS 201", status: p("Submitted", "green") },
      { name: "Dr. Sade Ajayi", dept: "Physics", courses: "PHY 203", status: p("Returned", "red") },
    ],
  },
  examinations: {
    stats: [{ label: "Papers", value: "386" }, { label: "Scheduled", value: "0", hint: "Exam period closed" }, { label: "Scripts moderated", value: "92%" }, { label: "Open queries", value: "7" }],
    columns: [{ key: "course", label: "Course", kind: "strong" }, { key: "date", label: "Date" }, { key: "venue", label: "Venue" }, { key: "candidates", label: "Candidates", kind: "num" }, { key: "status", label: "Moderation", kind: "pill" }],
    rows: [
      { course: "CSC 201 · Data structures", date: "12 Oct", venue: "Main Hall A", candidates: 220, status: p("Complete", "green") },
      { course: "MTH 201 · Linear algebra", date: "14 Oct", venue: "Main Hall B", candidates: 310, status: p("Complete", "green") },
      { course: "PHY 203 · Electromagnetism", date: "16 Oct", venue: "Science Block 2", candidates: 148, status: p("Query open", "amber") },
    ],
  },
  results: {
    stats: [{ label: "Batches", value: "28" }, { label: "Published", value: "24" }, { label: "Awaiting sign-off", value: "4" }, { label: "Transcript requests", value: "4" }],
    columns: [{ key: "item", label: "Item", kind: "strong" }, { key: "owner", label: "Owner" }, { key: "received", label: "Received" }, { key: "status", label: "Status", kind: "pill" }],
    rows: [
      { item: "CSC 301 · Result batch", owner: "Computer Science", received: "27 Oct · 09:18", status: p("HOD review", "purple") },
      { item: "PHY 203 · Result batch", owner: "Physics", received: "26 Oct · 17:40", status: p("Returned", "red") },
      { item: "Transcript · APL-TR-0084", owner: "Registry", received: "26 Oct · 12:06", status: p("Processing", "blue") },
      { item: "EDU 305 · Result batch", owner: "Education", received: "25 Oct · 15:12", status: p("Submitted", "blue") },
    ],
  },
  finance: {
    stats: [{ label: "Fees billed", value: "₦1.92B" }, { label: "Collected", value: "₦1.61B", hint: "84%" }, { label: "Outstanding", value: "₦310M" }, { label: "Provider", value: "None", hint: "No payment integration" }],
    columns: [{ key: "item", label: "Fee item", kind: "strong" }, { key: "billed", label: "Billed" }, { key: "collected", label: "Collected" }, { key: "status", label: "Reconciliation", kind: "pill" }],
    rows: [
      { item: "Tuition · 2025/26", billed: "₦1.40B", collected: "₦1.19B", status: p("In progress", "amber") },
      { item: "Acceptance fee", billed: "₦210M", collected: "₦210M", status: p("Reconciled", "green") },
      { item: "Technology levy", billed: "₦310M", collected: "₦210M", status: p("In progress", "amber") },
    ],
    note: "Finance details are shown only to permitted roles. Institution Admin access requires an explicit grant.",
  },
  communication: {
    stats: [{ label: "Notices sent", value: "18" }, { label: "Drafts", value: "2" }, { label: "Delivery service", value: "Not connected" }, { label: "Audience", value: "4,820" }],
    columns: [{ key: "title", label: "Notice", kind: "strong" }, { key: "audience", label: "Audience" }, { key: "sent", label: "Sent" }, { key: "status", label: "Status", kind: "pill" }],
    rows: [
      { title: "Library research skills session", audience: "All students", sent: "25 Oct · 10:00", status: p("Published", "green") },
      { title: "Result submission window open", audience: "Lecturers", sent: "27 Oct · 08:00", status: p("Published", "green") },
      { title: "Convocation guidelines", audience: "Graduating cohort", sent: "—", status: p("Draft", "amber") },
    ],
  },
  resources: {
    stats: [{ label: "Resources", value: "214" }, { label: "Published", value: "198" }, { label: "Under review", value: "16" }, { label: "External platform", value: "Not connected" }],
    columns: [{ key: "title", label: "Resource", kind: "strong" }, { key: "type", label: "Type" }, { key: "owner", label: "Owner" }, { key: "status", label: "Status", kind: "pill" }],
    rows: [
      { title: "Research skills handbook", type: "PDF", owner: "Library", status: p("Published", "green") },
      { title: "Data structures lecture notes", type: "Notes", owner: "Computer Science", status: p("Published", "green") },
      { title: "Academic integrity guide", type: "PDF", owner: "Registry", status: p("Under review", "amber") },
    ],
  },
  complaints: {
    stats: [{ label: "Open", value: "6" }, { label: "Resolved this term", value: "41" }, { label: "Avg. resolution", value: "3.2 days" }, { label: "Escalated", value: "1" }],
    columns: [{ key: "ref", label: "Reference", kind: "strong" }, { key: "subject", label: "Subject" }, { key: "from", label: "Raised by" }, { key: "status", label: "Status", kind: "pill" }],
    rows: [
      { ref: "CMP-0192", subject: "Missing CSC 203 score", from: "Student", status: p("Investigating", "amber") },
      { ref: "CMP-0190", subject: "Transcript delay", from: "Student", status: p("Open", "blue") },
      { ref: "CMP-0187", subject: "Incorrect programme on record", from: "Parent / Guardian", status: p("Escalated", "red") },
      { ref: "CMP-0181", subject: "Course registration error", from: "Student", status: p("Resolved", "green") },
    ],
  },
  reports: {
    stats: [{ label: "Reports available", value: "9" }, { label: "Last export", value: "26 Oct" }, { label: "Coverage", value: "24 / 28" }, { label: "Format", value: "CSV · PDF" }],
    columns: [{ key: "name", label: "Report", kind: "strong" }, { key: "scope", label: "Scope" }, { key: "updated", label: "Last updated" }, { key: "status", label: "Data", kind: "pill" }],
    rows: [
      { name: "Academic analytics · Department report", scope: "Published first-semester results", updated: "27 Oct 2026", status: p("Ready", "green") },
      { name: "Faculty pass-rate summary", scope: "Published batches only", updated: "27 Oct 2026", status: p("Ready", "green") },
      { name: "Graduation & NYSC cohort", scope: "2024/25 cohort", updated: "26 Oct 2026", status: p("Provisional", "amber") },
      { name: "Enrolment by programme", scope: "Active students", updated: "24 Oct 2026", status: p("Ready", "green") },
    ],
    note: "CGPA = weighted grade points ÷ attempted credits. Unpublished or returned batches are excluded from analytics.",
  },
  audit: {
    stats: [{ label: "Events today", value: "27" }, { label: "This week", value: "164" }, { label: "Record corrections", value: "5" }, { label: "Retention", value: "7 years" }],
    columns: [{ key: "event", label: "Event", kind: "strong" }, { key: "actor", label: "Actor" }, { key: "at", label: "Time" }, { key: "type", label: "Type", kind: "pill" }],
    rows: [
      { event: "Student contact correction recorded", actor: "Sola Olatunji · MIS / ICT", at: "27 Oct 2026 · 13:42", type: p("Record", "green") },
      { event: "Admission list Batch B uploaded", actor: "Admissions", at: "27 Oct 2026 · 09:32", type: p("Upload", "blue") },
      { event: "First semester results published", actor: "Registry", at: "26 Oct 2026 · 16:20", type: p("Result", "purple") },
      { event: "Graduation list confirmed", actor: "Registry", at: "25 Oct 2026 · 11:08", type: p("Graduation", "amber") },
    ],
  },
  settings: {
    stats: [{ label: "Institution", value: "Ìmọ University" }, { label: "Domain", value: "imo.apl.ng" }, { label: "Session", value: "2025/26" }, { label: "Grading scale", value: "5.00" }],
    columns: [{ key: "setting", label: "Setting", kind: "strong" }, { key: "value", label: "Value" }, { key: "owner", label: "Managed by" }],
    rows: [
      { setting: "Institution name", value: "Ìmọ University", owner: "Platform" },
      { setting: "Academic session", value: "2025/26 · First semester", owner: "Registry" },
      { setting: "Grading scale", value: "5.00 maximum · A–F", owner: "Senate" },
      { setting: "NYSC eligibility threshold", value: "Final CGPA ≥ 2.00", owner: "Institution" },
    ],
  },
};
