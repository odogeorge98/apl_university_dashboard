export interface NavItem { id: string; label: string; to: string; icon: string }
export interface NavGroup { label: string; items: NavItem[] }

export const navGroups: NavGroup[] = [
  { label: "Workspace", items: [
    { id: "overview", label: "Overview", to: "/portal", icon: "overview" },
    { id: "admissions", label: "Admissions", to: "/portal/admissions", icon: "admissions" },
    { id: "students", label: "Students", to: "/portal/students", icon: "students" },
  ] },
  { label: "Academics", items: [
    { id: "faculties", label: "Faculties", to: "/portal/faculties", icon: "faculties" },
    { id: "departments", label: "Departments", to: "/portal/departments", icon: "departments" },
    { id: "programmes", label: "Programmes", to: "/portal/programmes", icon: "programmes" },
    { id: "courses", label: "Courses", to: "/portal/courses", icon: "courses" },
    { id: "registration", label: "Registration", to: "/portal/registration", icon: "registration" },
    { id: "lecturers", label: "Lecturers", to: "/portal/lecturers", icon: "lecturers" },
    { id: "examinations", label: "Examinations", to: "/portal/examinations", icon: "examinations" },
    { id: "results", label: "Results & transcripts", to: "/portal/results", icon: "results" },
    { id: "graduation", label: "Graduation & NYSC", to: "/portal/graduation", icon: "graduation" },
  ] },
  { label: "Operations", items: [
    { id: "finance", label: "Finance & fees", to: "/portal/finance", icon: "finance" },
    { id: "communication", label: "Communication", to: "/portal/communication", icon: "communication" },
    { id: "resources", label: "Resources", to: "/portal/resources", icon: "resources" },
    { id: "complaints", label: "Complaints", to: "/portal/complaints", icon: "complaints" },
    { id: "reports", label: "Reports", to: "/portal/reports", icon: "reports" },
  ] },
  { label: "Administration", items: [
    { id: "studio", label: "Website studio", to: "/portal/studio", icon: "studio" },
    { id: "integrations", label: "Integrations", to: "/portal/integrations", icon: "integrations" },
    { id: "subscription", label: "Subscription", to: "/portal/subscription", icon: "layers" },
    { id: "users", label: "Users & permissions", to: "/portal/users", icon: "users" },
    { id: "audit", label: "Audit trail", to: "/portal/audit", icon: "audit" },
    { id: "settings", label: "Settings", to: "/portal/settings", icon: "settings" },
  ] },
];

export const allNav = navGroups.flatMap((g) => g.items);

export function activeNavId(path: string): string {
  if (path === "/portal" || path === "/portal/") return "overview";
  const hit = allNav.find((n) => n.id !== "overview" && (path === n.to || path.startsWith(n.to + "/")));
  return hit?.id ?? "";
}
