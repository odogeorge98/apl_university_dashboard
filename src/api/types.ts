export type Tone = "purple" | "amber" | "blue" | "red" | "green" | "grey";

export interface Pill { label: string; tone: Tone }

/* ---------- Overview ---------- */
export interface OverviewData {
  institution: { name: string; domain: string; location: string; session: string; term: string };
  admin: { name: string; role: string };
  asOf: string;
  termStatus: { session: string; term: string; phase: string; windowNote: string };
  stats: {
    activeStudents: { value: number; faculties: number; departments: number };
    publishedBatches: { published: number; total: number };
    openRequests: { value: number; records: number; transcripts: number };
    nyscReview: { value: number; cohort: string };
  };
  quickActions: { id: string; title: string; hint: string; to: string }[];
  cgpaTrend: { session: string; value: number }[];
  passRate: number;
  calendar: { id: string; title: string; meta: string; status: "Open" | "Upcoming"; tone: Tone }[];
  institutionCgpa: { session: string; value: number; max: number };
  reviewQueue: { id: string; item: string; owner: string; received: string; status: string; tone: Tone; action: string; to: string; dot: Tone }[];
  facultyPerformance: { name: string; passRate: number; tone: Tone }[];
  activity: { id: string; title: string; meta: string; at: string; icon: "doc" | "user" | "bell" | "upload"; tone: Tone }[];
  departmentReport: { department: string; students: number; meanCgpa: number; passRate: number; tone: Tone; top?: boolean }[];
}

/* ---------- Students ---------- */
export interface StudentSummary {
  id: string; name: string; matric: string; programme: string; level: number;
  faculty: string; department: string; cgpa: number;
  standing: "Good standing" | "Honours track" | "Academic probation" | "Pending enrolment" | "Graduated";
  status: "active" | "pending" | "graduated";
}
export interface RegistryOverview {
  stats: { active: number; department: { name: string; count: number }; pending: number; requests: number };
  departments: string[]; levels: number[];
  imports: { id: string; file: string; detail: string }[];
  policy: { title: string; body: string };
}
export interface StudentDetail {
  id: string; name: string; matric: string; programme: string; faculty: string; level: number;
  photo?: string; badges: Pill[];
  cgpa: { value: number; points: number; credits: number };
  gpa: { value: number; points: number; credits: number };
  creditsEarned: { earned: number; total: number };
  nysc: { label: string; hint: string };
  profile: { field: string; value: string }[];
  guardian: { name: string; relation: string; note: string; access: string };
  activity: { id: string; title: string; meta: string; tone: Tone }[];
  results: { course: string; credits: number; score: number; grade: string }[];
  registration: { course: string; credits: number; status: string }[];
  documents: { name: string; type: string; date: string }[];
  changeHistory: { field: string; from: string; to: string; by: string; at: string }[];
}

/* ---------- Graduation & NYSC ---------- */
export interface NyscRecord {
  id: string; name: string; matric: string; cgpa: number;
  graduation: "Confirmed" | "Pending"; listed: boolean;
  state: "eligible" | "below" | "missing";
}
export interface GraduationNyscData {
  cohort: string;
  stats: { cohort: number; submitted: number; eligible: number; attention: number; unlisted: number; belowThreshold: number };
  banner: { title: string; body: string };
  records: NyscRecord[];
  graduationReview: { id: string; name: string; matric: string; programme: string; cgpa: number; clearance: string; tone: Tone }[];
  verificationHistory: { id: string; list: string; submittedBy: string; at: string; status: string; tone: Tone; note: string }[];
  validations: { title: string; body: string }[];
}

/* ---------- Integrations ---------- */
export interface IntegrationCategory { id: string; title: string; icon: "wallet" | "mail" | "book"; summary: string; finance: string; scope: string }
export interface ChecklistItem { id: string; requirement: string; owner: string; state: string; tone: Tone; done: boolean }
export interface IntegrationsData {
  banner: { title: string; body: string };
  categories: IntegrationCategory[];
  checklist: ChecklistItem[];
}

/* ---------- Roles ---------- */
export interface RoleRow { role: string; scope: string; records: string; results: string; finance: string; approval: string; group: "staff" | "learner" | "audit" }
export interface RolesData {
  rows: RoleRow[];
  users: { id: string; name: string; role: string; scope: string }[];
  governance: { title: string; body: string; tone: Tone }[];
}

/* ---------- Generic modules ---------- */
export type Cell = string | number | Pill;
export interface ModuleData {
  stats: { label: string; value: string; hint?: string }[];
  columns: { key: string; label: string; kind?: "text" | "pill" | "strong" | "num" }[];
  rows: Record<string, Cell>[];
  note?: string;
}
