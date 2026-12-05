/**
 * Student portal data service.
 *
 * Every read returns the typed shape the pages need; every write returns a small result.
 * MOCK MODE keeps the student's actions (course selection, transcript drafts, fee transfer state,
 * bookmarks, preferences) in localStorage so the whole flow can be demonstrated without a backend.
 * LIVE MODE calls the routes in ./endpoints — adapt payloads in this file only.
 */
import { USE_MOCKS, delay, request } from "./client";
import { endpoints } from "./endpoints";

/* =========================================================== types */
export type Tone = "green" | "purple" | "amber" | "blue" | "red" | "grey";

export interface CourseResult { code: string; title: string; credits: number; score: number; grade: string; points: number }
export interface SemesterResults {
  id: string; label: string; published: string; courses: CourseResult[];
  credits: number; weighted: number; gpa: number;
}
export interface Gpa { value: number; points: number; credits: number }

export interface StudentRecord {
  name: string; matric: string; programme: string; faculty: string; level: number; institution: string; city: string; entry: string; entrySession: string; photo: string;
}
export interface StudentHome {
  student: StudentRecord;
  term: { session: string; term: string; phase: string };
  current: SemesterResults;
  cumulative: Gpa;
  previous: { credits: number; points: number };
  creditsEarned: { earned: number; required: number };
  coursesPassed: { passed: number; total: number };
  nextSteps: { id: string; title: string; meta: string; status: string; tone: Tone; to: string }[];
  fees: { charged: number; recorded: number; outstanding: number };
  news: NewsItem[];
}
export interface NewsItem { id: string; title: string; meta: string; tone: Tone; category: string; body: string }

export interface PlanCourse { code: string; title: string; credits: number; prerequisite: string; eligible: boolean; reason?: string; category: "Core" | "General" | "Elective" }
export interface RegistrationPlan {
  session: string; term: string; programme: string; level: number; selected: string[];
  courses: PlanCourse[]; additional: PlanCourse[];
  limits: { min: number; max: number }; cgpa: number; standing: string;
  window: { configured: boolean; note: string };
}

export interface TranscriptRequest { reference: string; status: "Processing" | "Draft"; submitted: string; recipient: string; email: string; purpose: string; delivery: string; dispatched: boolean; steps: { title: string; meta: string; state: "done" | "active" | "pending" }[] }
export interface TranscriptData {
  institution: string; office: string; programme: string; entry: string;
  previous: { session: string; credits: number; points: number; gpa: number }[];
  current: SemesterResults; cumulative: Gpa;
  active: TranscriptRequest; drafts: TranscriptRequest[];
  history: { total: number; processing: number; dispatched: number };
}
export interface NewTranscriptInput { recipient: string; email: string; purpose: string; delivery: string }

export interface FeeLine { entry: string; charge?: number; recorded?: number }
export type TransferStatus = "none" | "reported" | "confirmed" | "enquiry";
export interface FeesData {
  session: string; term: string; invoice: string; lines: FeeLine[]; charged: number; recorded: number; outstanding: number;
  account: { number: string; bank: string; beneficiary: string; reference: string };
  transfer: { status: TransferStatus; amount: number; checks: number; enquiry?: { reference: string; submittedAt: string } };
}
export interface EnquiryInput { amount: number; bankStatus: string; reference: string; message: string; evidence: string }

export interface NyscData {
  status: string; summary: string; credits: { earned: number; required: number };
  checklist: { id: string; title: string; meta: string; state: "done" | "todo"; tag: string; tone: Tone }[];
  later: string;
}

export interface Resource { id: string; kind: "Video" | "Past questions" | "Nano degree"; kindLabel: string; title: string; byline: string; format: string; icon: "book" | "doc" | "graduation"; course: string; description: string; extra: string; saved: boolean;
  chapters?: { at: string; title: string }[]; materials?: { name: string; meta: string; action: "Download" | "Open" }[]; related?: string[] }
export interface Scholar { id: string; name: string; subject: string; institution: string; blurb: string; photo: string; bookmarked: boolean; journey: string[] }
export interface Preferences { directoryHidden: boolean; activityPrivate: boolean; academic: boolean; requests: boolean; digest: boolean }

/* ======================================================= helpers */
export const GRADE_SCALE = [
  { g: "A", range: "70–100", pts: 5, min: 70 }, { g: "B", range: "60–69", pts: 4, min: 60 }, { g: "C", range: "50–59", pts: 3, min: 50 },
  { g: "D", range: "45–49", pts: 2, min: 45 }, { g: "E", range: "40–44", pts: 1, min: 40 }, { g: "F", range: "0–39", pts: 0, min: 0 },
];
export const gradeFor = (score: number) => GRADE_SCALE.find((g) => score >= g.min) ?? GRADE_SCALE[5];
export const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");

function course(code: string, title: string, score: number, credits = 3): CourseResult {
  const g = gradeFor(score);
  return { code, title, credits, score, grade: g.g, points: g.pts * credits };
}
function semester(id: string, label: string, published: string, courses: CourseResult[]): SemesterResults {
  const credits = courses.reduce((a, c) => a + c.credits, 0), weighted = courses.reduce((a, c) => a + c.points, 0);
  return { id, label, published, courses, credits, weighted, gpa: weighted / credits };
}

const current = semester("2025-26-1", "2025/26 · First semester", "Published 26 October", [
  course("CSC 201", "Data structures", 78), course("CSC 203", "Digital logic", 68), course("MTH 201", "Linear algebra", 72),
  course("STA 201", "Probability I", 65), course("GST 201", "Nigerian peoples & culture", 58), course("CSC 205", "Computer architecture", 75),
]);
const previous = { credits: 30, points: 120 };
const cumulative: Gpa = { points: previous.points + current.weighted, credits: previous.credits + current.credits, value: (previous.points + current.weighted) / (previous.credits + current.credits) };

const earlier = [
  { id: "2024-25-1", label: "2024/25 · First semester", session: "2024/25 · First", credits: 15, points: 60 },
  { id: "2024-25-2", label: "2024/25 · Second semester", session: "2024/25 · Second", credits: 15, points: 60 },
];

const record: StudentRecord = {
  name: "Amina Yusuf", matric: "CSC/24/001", programme: "B.Sc. Computer Science", faculty: "Faculty of Science", level: 200,
  institution: "Ìmọ University", city: "Ibadan", entry: "UTME · 2024/25", entrySession: "2024/25", photo: "/images/amina-yusuf.jpg",
};

const news: NewsItem[] = [
  { id: "n1", title: "Research skills clinic: finding credible sources", meta: "Library · 30 October · 12:00 WAT · Upcoming", tone: "purple", category: "Library", body: "A practical hour on locating, judging and citing sources for coursework and research. Open to all students; bring a topic you are working on." },
  { id: "n2", title: "Department result enquiries window", meta: "Academic office · 27 October – 3 November", tone: "amber", category: "Registry", body: "Result enquiries are open until 3 November. Include the course code and semester, and raise corrections through the Registry route — scores are read-only." },
  { id: "n3", title: "First-semester academic calendar reminder", meta: "Registry · 16 teaching weeks in this semester", tone: "green", category: "Registry", body: "The first semester runs for 16 teaching weeks. Senate will consider results on 16 November." },
  { id: "n4", title: "Student research exhibition opens this week", meta: "Faculty of Science · Published 25 October · Campus", tone: "green", category: "Campus", body: "Undergraduate research posters from across the Faculty of Science, with short talks each afternoon." },
];

const plan: RegistrationPlan = {
  session: "2025/26", term: "Second semester", programme: "B.Sc. Computer Science", level: 200,
  selected: ["CSC 202", "CSC 204", "CSC 206", "MTH 202", "STA 202", "GST 202"],
  courses: [
    { code: "CSC 202", title: "Object-oriented programming", credits: 3, prerequisite: "CSC 201 · Passed", eligible: true, category: "Core" },
    { code: "CSC 204", title: "Database systems", credits: 3, prerequisite: "CSC 201 · Passed", eligible: true, category: "Core" },
    { code: "CSC 206", title: "Discrete structures", credits: 3, prerequisite: "MTH 201 · Passed", eligible: true, category: "Core" },
    { code: "MTH 202", title: "Differential equations", credits: 3, prerequisite: "MTH 201 · Passed", eligible: true, category: "Core" },
    { code: "STA 202", title: "Statistical inference", credits: 3, prerequisite: "STA 201 · Passed", eligible: true, category: "Core" },
    { code: "GST 202", title: "Entrepreneurship", credits: 3, prerequisite: "No prerequisite", eligible: true, category: "General" },
  ],
  additional: [{ code: "CSC 302", title: "Software engineering", credits: 3, prerequisite: "CSC 202 · Not yet taken", eligible: false, reason: "Not eligible · 300 level", category: "Elective" }],
  limits: { min: 15, max: 24 }, cgpa: 4.13, standing: "Good standing",
  window: { configured: false, note: "Institution setup not completed · Setup" },
};

const aTranscript: TranscriptRequest = {
  reference: "APL-TR-0084", status: "Processing", submitted: "26 Oct 2026", recipient: "Westland Graduate College", email: "admissions@westland.example.edu", purpose: "Postgraduate application", delivery: "Electronic copy to recipient · Preference only", dispatched: false,
  steps: [{ title: "Request received", meta: "26 Oct · 12:06 WAT · Complete", state: "done" }, { title: "Academic record verification", meta: "Assigned to Registry · 27 Oct · In progress", state: "active" }, { title: "Certification & dispatch", meta: "Not dispatched · Pending", state: "pending" }],
};

const feeLines: FeeLine[] = [
  { entry: "Tuition charge", charge: 120_000 }, { entry: "Registration charge", charge: 20_000 }, { entry: "Library charge", charge: 15_000 },
  { entry: "Laboratory charge", charge: 20_000 }, { entry: "Student services charge", charge: 10_000 }, { entry: "Existing finance record", recorded: 120_000 },
];

const scholars: Scholar[] = [
  { id: "kemi-adebayo", name: "Kemi Adebayo", subject: "Computer Science", institution: "Ìmọ University", blurb: "Accessible digital learning tools for Nigerian undergraduates.", photo: "/images/kemi-adebayo.jpg", bookmarked: false,
    journey: ["Kemi studies how learning software can work for students on low-bandwidth connections and shared devices.", "Her interests include accessible interface design, offline-first tools and peer tutoring communities.", "Example profile for the design concept — not a real person, award or endorsement."] },
  { id: "ikenna-obi", name: "Ikenna Obi", subject: "Mathematics", institution: "Ekun University", blurb: "Visual approaches to mathematical reasoning and student learning.", photo: "/images/ikenna-obi.jpg", bookmarked: false,
    journey: ["Ikenna explores how diagrams and worked visual examples help first-year students build intuition.", "He runs weekly problem clinics and collects short reflections from students about what finally made an idea click.", "Example profile for the design concept — not a real person, award or endorsement."] },
  { id: "hauwa-bello", name: "Hauwa Bello", subject: "Education", institution: "Rivergate University", blurb: "Teaching practice, inclusive classrooms and learning support.", photo: "/images/hauwa-bello.jpg", bookmarked: false,
    journey: ["Hauwa researches inclusive teaching practice in large lecture settings.", "She is interested in how small changes — seating, pacing, feedback — change who participates.", "Example profile for the design concept — not a real person, award or endorsement."] },
  { id: "damilola-akin", name: "Damilola Akin", subject: "Statistics", institution: "Ìmọ University", blurb: "Helping students understand data, uncertainty and evidence.", photo: "/images/damilola-akin.jpg", bookmarked: false,
    journey: ["Damilola teaches introductory statistics through everyday questions: markets, health and sport.", "He is building a short guide to reading charts critically.", "Example profile for the design concept — not a real person, award or endorsement."] },
  { id: "ngozi-eze", name: "Ngozi Eze", subject: "Environmental studies", institution: "Ekun University", blurb: "Community perspectives on sustainable learning environments.", photo: "/images/ngozi-eze.jpg", bookmarked: false,
    journey: ["Ngozi studies how campuses can use shade, water and green space to support learning.", "Her fieldwork combines student walks, short surveys and simple measurements.", "Example profile for the design concept — not a real person, award or endorsement."] },
  { id: "sadiya-musa", name: "Sadiya Musa", subject: "Social sciences", institution: "Rivergate University", blurb: "Understanding participation and belonging in university life.", photo: "/images/sadiya-musa.jpg", bookmarked: false,
    journey: ["Sadiya researches how first-generation students find community in their first year.", "She is interested in mentoring, study groups and the small moments that build belonging.", "Example profile for the design concept — not a real person, award or endorsement."] },
];

const resources: Resource[] = [
  { id: "thinking-in-data-structures", kind: "Video", kindLabel: "VIDEO · 24 MIN", title: "Thinking in data structures", byline: "CSC 201 · Dr. Chidi Okonkwo", format: "24-minute video", icon: "book", course: "CSC 201", saved: false,
    description: "Build a clearer mental model for organising data. Dr. Chidi Okonkwo introduces arrays, linked lists, stacks and queues, and shows how the problem you are solving informs the structure you choose.",
    extra: "By the end, you should be able to compare common structures, describe their core operations and explain a choice using a simple example.",
    chapters: [{ at: "00:00", title: "Thinking about data" }, { at: "04:20", title: "Arrays and linked lists" }, { at: "10:15", title: "Stacks and queues" }, { at: "17:40", title: "Choosing a structure" }, { at: "22:10", title: "Recap and next steps" }],
    materials: [{ name: "Data structures · Companion notes", meta: "PDF · Key concepts, diagrams and review questions", action: "Download" }, { name: "Practice: choose a structure", meta: "Worksheet · Compare everyday computing examples", action: "Open" }],
    related: ["linear-algebra-2024-25", "introduction-to-research-methods"] },
  { id: "linear-algebra-2024-25", kind: "Past questions", kindLabel: "PAST QUESTIONS · PDF", title: "Linear algebra · 2024/25", byline: "MTH 201 · 18 pages", format: "18-page PDF", icon: "doc", course: "MTH 201", saved: false,
    description: "The 2024/25 Linear algebra paper with marking guidance. Use it to practise under timed conditions, then compare your approach with the guidance.",
    extra: "Past questions are for revision. They are not a guide to what will be examined this year.",
    materials: [{ name: "Linear algebra · 2024/25 paper", meta: "PDF · 18 pages", action: "Download" }], related: ["thinking-in-data-structures", "introduction-to-research-methods"] },
  { id: "introduction-to-research-methods", kind: "Nano degree", kindLabel: "NANO DEGREE · DIRECTORY", title: "Introduction to research methods", byline: "Learning pathway · 4 modules", format: "4-module pathway", icon: "graduation", course: "GST", saved: false,
    description: "A four-module pathway covering questions, sources, methods and writing up. Designed for first- and second-year students starting their first research task.",
    extra: "Complete the modules in order; each takes about an hour.",
    chapters: [{ at: "Module 1", title: "Asking a good question" }, { at: "Module 2", title: "Finding and judging sources" }, { at: "Module 3", title: "Choosing a method" }, { at: "Module 4", title: "Writing it up" }],
    materials: [{ name: "Pathway workbook", meta: "PDF · Exercises for every module", action: "Download" }], related: ["thinking-in-data-structures", "linear-algebra-2024-25"] },
];

/* ====================================================== persistence */
const KEY = "apl.student.v1";
interface Saved {
  selected?: string[]; drafts?: TranscriptRequest[]; transfer?: FeesData["transfer"]; bookmarks?: string[]; savedResources?: string[]; prefs?: Preferences; corrections?: number;
}
const read = (): Saved => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; } };
const write = (patch: Saved) => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch })); } catch { /* storage unavailable: continue for this session */ } };
const defaultPrefs: Preferences = { directoryHidden: false, activityPrivate: false, academic: true, requests: true, digest: false };

const feeTotals = () => {
  const charged = feeLines.reduce((a, l) => a + (l.charge ?? 0), 0), recorded = feeLines.reduce((a, l) => a + (l.recorded ?? 0), 0);
  return { charged, recorded, outstanding: charged - recorded };
};

/* ========================================================== queries */
export const getStudentHome = (): Promise<StudentHome> => {
  if (!USE_MOCKS) return request<StudentHome>(endpoints.studentOverview);
  const t = feeTotals();
  const transfer = read().transfer;
  return delay<StudentHome>({
    student: record, term: { session: "2025/26", term: "First semester", phase: "Results publication & review" }, current, cumulative, previous,
    creditsEarned: { earned: 48, required: 144 }, coursesPassed: { passed: 6, total: 6 },
    nextSteps: [
      { id: "s1", title: "Review second-semester course plan", meta: "18 credits proposed · Registration preview · Draft", status: "Draft", tone: "grey", to: "/student/registration" },
      { id: "s2", title: "Transcript request APL-TR-0084", meta: "Submitted 26 Oct · Registry processing · Processing", status: "In review", tone: "purple", to: "/student/transcripts" },
      { id: "s3", title: "NYSC eligibility", meta: "Not yet eligible · Graduation not confirmed", status: "Not yet", tone: "grey", to: "/student/nysc" },
    ],
    fees: transfer?.status === "confirmed" ? { charged: t.charged, recorded: t.charged, outstanding: 0 } : t, news,
  }, 350);
};

export const getRegistrationPlan = (): Promise<RegistrationPlan> =>
  USE_MOCKS ? delay({ ...plan, selected: read().selected ?? plan.selected }, 250) : request<RegistrationPlan>(endpoints.studentRegistration);

export const getResults = (semesterId?: string): Promise<{ options: { id: string; label: string }[]; semester: SemesterResults; cumulative: Gpa; previous: { credits: number; points: number }; creditsEarned: { earned: number; required: number }; student: StudentRecord }> => {
  if (!USE_MOCKS) return request(endpoints.studentResults, { query: { semester: semesterId } });
  return delay({ options: [{ id: current.id, label: current.label }, ...earlier.map((e) => ({ id: e.id, label: e.label }))], semester: current, cumulative, previous, creditsEarned: { earned: 48, required: 144 }, student: record }, 300);
};

export const getTranscript = (): Promise<TranscriptData> => {
  if (!USE_MOCKS) return request<TranscriptData>(endpoints.studentTranscripts);
  const drafts = read().drafts ?? [];
  return delay({
    institution: "Ìmọ University", office: "Office of the Registrar · Ibadan, Oyo State, Nigeria", programme: record.programme, entry: `Entry session: ${record.entrySession}`,
    previous: earlier.map((e) => ({ session: e.session, credits: e.credits, points: e.points, gpa: e.points / e.credits })), current, cumulative, active: aTranscript, drafts,
    history: { total: 1, processing: 1, dispatched: 0 },
  }, 300);
};

export const getFees = (): Promise<FeesData> => {
  if (!USE_MOCKS) return request<FeesData>(endpoints.studentFees);
  const t = feeTotals();
  const transfer = read().transfer ?? { status: "none" as TransferStatus, amount: t.outstanding, checks: 0 };
  const confirmed = transfer.status === "confirmed";
  return delay({
    session: "2025/26", term: "First semester", invoice: "APL-INV-25-001", lines: feeLines, charged: t.charged, recorded: confirmed ? t.charged : t.recorded, outstanding: confirmed ? 0 : t.outstanding,
    account: { number: "1012345678", bank: "Access Bank", beneficiary: "Ìmọ University / Amina Yusuf", reference: "DEMO-TRF-65000" }, transfer: { ...transfer, amount: t.outstanding },
  }, 250);
};

export const getNysc = (): Promise<NyscData> => {
  if (!USE_MOCKS) return request<NyscData>(endpoints.studentNysc);
  return delay({
    status: "Not yet eligible", summary: "Graduation has not been confirmed. You are currently a 200-level B.Sc. Computer Science student.", credits: { earned: 48, required: 144 },
    checklist: [
      { id: "c1", title: "Student identity on record", meta: "Amina Yusuf · CSC/24/001 · Institution-maintained record", state: "done", tag: "Recorded", tone: "green" },
      { id: "c2", title: "Complete programme requirements", meta: "48 of 144 credits earned · Programme still in progress", state: "todo", tag: "Not yet", tone: "grey" },
      { id: "c3", title: "Graduation confirmed", meta: "No institution graduation confirmation is on record", state: "todo", tag: "Required", tone: "grey" },
      { id: "c4", title: "Institution clearance & eligibility review", meta: "To be reviewed by Registry at the appropriate stage", state: "todo", tag: "Pending", tone: "grey" },
      { id: "c5", title: "Institution NYSC list confirmation", meta: "Not on a confirmed graduating-cohort list", state: "todo", tag: "Not yet", tone: "grey" },
    ],
    later: "Programme completion → Graduation confirmation → Institution review → Approved next steps.",
  }, 250);
};

export const getResources = (): Promise<{ resources: Resource[]; news: NewsItem[] }> => {
  if (!USE_MOCKS) return request(endpoints.studentResources);
  const saved = read().savedResources ?? [];
  return delay({ resources: resources.map((r) => ({ ...r, saved: saved.includes(r.id) })), news }, 250);
};
export const getResource = async (id: string): Promise<{ resource: Resource; related: Resource[] }> => {
  if (!USE_MOCKS) return request(`${endpoints.studentResources}/${id}`);
  const saved = read().savedResources ?? [];
  const r = resources.find((x) => x.id === id);
  if (!r) throw new Error("That resource isn't available.");
  return delay({ resource: { ...r, saved: saved.includes(r.id) }, related: (r.related ?? []).map((rid) => resources.find((x) => x.id === rid)!).filter(Boolean) }, 250);
};

export const getScholars = (): Promise<Scholar[]> => {
  if (!USE_MOCKS) return request<Scholar[]>(endpoints.studentScholars);
  const b = read().bookmarks ?? [];
  return delay(scholars.map((s) => ({ ...s, bookmarked: b.includes(s.id) })), 250);
};

export const getPreferences = (): Promise<Preferences> =>
  USE_MOCKS ? delay(read().prefs ?? defaultPrefs, 150) : request<Preferences>(endpoints.studentPreferences);
export const getStudentRecord = (): Promise<StudentRecord> => (USE_MOCKS ? delay(record, 100) : request<StudentRecord>(endpoints.studentMe));

/* ========================================================= mutations */
export const saveRegistrationSelection = (selected: string[]): void => { write({ selected }); };

export const saveTranscriptDraft = async (input: NewTranscriptInput): Promise<TranscriptRequest> => {
  if (!USE_MOCKS) return request<TranscriptRequest>(endpoints.studentTranscripts, { method: "POST", body: input });
  await delay(null, 500);
  const draft: TranscriptRequest = { reference: `DRAFT-${Math.floor(1000 + Math.random() * 9000)}`, status: "Draft", submitted: "Not submitted", recipient: input.recipient, email: input.email, purpose: input.purpose, delivery: input.delivery, dispatched: false, steps: [] };
  write({ drafts: [draft, ...(read().drafts ?? [])] });
  return draft;
};
export const removeTranscriptDraft = (reference: string): void => { write({ drafts: (read().drafts ?? []).filter((d) => d.reference !== reference) }); };

/** "I have transferred" — records the student's report; it never confirms a payment. */
export const reportTransfer = async (amount: number): Promise<void> => {
  if (!USE_MOCKS) return request<void>(endpoints.studentFeeTransfer, { method: "POST", body: { amount } });
  write({ transfer: { status: "reported", amount, checks: 0 } });
};
/** Asks the backend for the bank-confirmation state. Mock: the second check simulates a confirmation. */
export const checkTransferStatus = async (): Promise<TransferStatus> => {
  if (!USE_MOCKS) return (await request<{ status: TransferStatus }>(`${endpoints.studentFeeTransfer}/status`)).status;
  await delay(null, 700);
  const t = read().transfer; if (!t || t.status === "none") return "none";
  if (t.status === "confirmed") return "confirmed";
  const checks = (t.checks ?? 0) + 1;
  const status: TransferStatus = checks >= 2 && t.status === "reported" ? "confirmed" : t.status;
  write({ transfer: { ...t, checks, status } });
  return status;
};
export const submitFeeEnquiry = async (input: EnquiryInput): Promise<{ reference: string }> => {
  if (!USE_MOCKS) return request(endpoints.studentFeeEnquiry, { method: "POST", body: input });
  await delay(null, 700);
  const reference = `FIN-ENQ-${Math.floor(1000 + Math.random() * 9000)}`;
  const t = read().transfer ?? { status: "reported" as TransferStatus, amount: input.amount, checks: 0 };
  write({ transfer: { ...t, status: "enquiry", enquiry: { reference, submittedAt: new Date().toISOString() } } });
  return { reference };
};
export const resetTransfer = (): void => { write({ transfer: { status: "none", amount: 65_000, checks: 0 } }); };

export const toggleBookmark = (id: string): boolean => { const b = new Set(read().bookmarks ?? []); const on = !b.has(id); on ? b.add(id) : b.delete(id); write({ bookmarks: [...b] }); return on; };
export const toggleSavedResource = (id: string): boolean => { const b = new Set(read().savedResources ?? []); const on = !b.has(id); on ? b.add(id) : b.delete(id); write({ savedResources: [...b] }); return on; };

export const savePreferences = async (p: Preferences): Promise<void> => {
  if (!USE_MOCKS) return request<void>(endpoints.studentPreferences, { method: "PUT", body: p });
  await delay(null, 450); write({ prefs: p });
};
export const requestCorrection = async (payload: { field: string; details: string }): Promise<{ reference: string }> => {
  if (!USE_MOCKS) return request(endpoints.studentCorrectionRequest, { method: "POST", body: payload });
  await delay(null, 600);
  return { reference: `COR-${Math.floor(1000 + Math.random() * 9000)}` };
};
