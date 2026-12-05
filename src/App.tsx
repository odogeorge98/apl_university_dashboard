import { useEffect, type ReactElement } from "react";
import { BrowserRouter, matchPath, useLocation, useNavigate } from "./lib/router";
import { AuthProvider, useAuth } from "./lib/auth";
import { allNav } from "./lib/nav";
import { Shell } from "./components/Shell";
import { PageLoading, Toaster } from "./components/ui";
import Overview from "./pages/Overview";
import Students from "./pages/Students";
import StudentDetail from "./pages/StudentDetail";
import GraduationNysc from "./pages/GraduationNysc";
import Integrations from "./pages/Integrations";
import UsersPermissions from "./pages/UsersPermissions";
import ModulePage from "./pages/ModulePage";
import NotFound from "./pages/NotFound";
import PublicSite from "./pages/PublicSite";
import Recover from "./pages/Recover";
import Onboarding from "./pages/Onboarding";
import { StudentShell } from "./components/StudentShell";
import StudentOverview from "./pages/StudentOverview";
import StudentRegistration from "./pages/StudentRegistration";
import StudentResults from "./pages/StudentResults";
import StudentTranscripts from "./pages/StudentTranscripts";
import { FeesConfirming, FeesLedger, FeesPay, FeesReceipt, FeesTrace } from "./pages/StudentFees";
import { StudentNysc, StudentProfile, StudentResourceDetail, StudentResources, StudentScholars } from "./pages/StudentMisc";
import { SubscriptionChoose, SubscriptionPercentage, SubscriptionReview } from "./pages/Subscription";
import Login, { NEXT_KEY } from "./pages/Login";
import StudioHome from "./studio/StudioHome";
import StudioEditor from "./studio/StudioEditor";
import StudioPreview from "./studio/StudioPreview";

const MODULE_IDS = new Set(["admissions", "faculties", "departments", "programmes", "courses", "registration", "lecturers", "examinations", "results", "finance", "communication", "resources", "complaints", "reports", "audit", "settings"]);

/** Everything under /portal (staff) and /student requires a signed-in user with the matching role. */
function PortalGuard({ path }: { path: string }): ReactElement | null {
  const { user, ready } = useAuth();
  const nav = useNavigate();
  const isStudentArea = path === "/student" || path.startsWith("/student/");
  const kind = user?.kind ?? "institution";
  useEffect(() => {
    if (!ready) return;
    if (!user) { sessionStorage.setItem(NEXT_KEY, path); nav("/login", { replace: true }); return; }
    if (isStudentArea && kind !== "student") nav("/portal", { replace: true });
    if (!isStudentArea && kind === "student") nav("/student", { replace: true });
  }, [ready, user, path, nav, isStudentArea, kind]);
  if (!ready || !user || (isStudentArea && kind !== "student") || (!isStudentArea && kind === "student")) return <PageLoading />;
  if (isStudentArea) return <StudentShell><StudentRoutes path={path} /></StudentShell>;

  // Full-screen draft preview (no portal chrome)
  const prev = matchPath("/portal/studio/preview/:id", path);
  if (prev) return <StudioPreview pageId={prev.id} />;

  return <Shell><PortalRoutes path={path} /></Shell>;
}

function StudentRoutes({ path }: { path: string }): ReactElement {
  const clean = path.replace(/\/+$/, "") || "/student";
  useEffect(() => { document.title = "Student portal · Academic Pavilion"; }, [clean]);
  if (clean === "/student") return <StudentOverview />;
  if (clean === "/student/registration") return <StudentRegistration />;
  if (clean === "/student/results") return <StudentResults />;
  if (clean === "/student/transcripts") return <StudentTranscripts />;
  if (clean === "/student/fees") return <FeesLedger />;
  if (clean === "/student/fees/pay") return <FeesPay />;
  if (clean === "/student/fees/confirming") return <FeesConfirming />;
  if (clean === "/student/fees/trace") return <FeesTrace />;
  if (clean === "/student/fees/receipt") return <FeesReceipt />;
  if (clean === "/student/nysc") return <StudentNysc />;
  if (clean === "/student/resources") return <StudentResources />;
  const res = matchPath("/student/resources/:id", clean);
  if (res) return <StudentResourceDetail key={res.id} id={res.id} />;
  if (clean === "/student/scholars") return <StudentScholars />;
  if (clean === "/student/profile") return <StudentProfile />;
  return <NotFound />;
}

function PortalRoutes({ path }: { path: string }): ReactElement {
  const clean = path.replace(/\/+$/, "") || "/portal";
  useEffect(() => {
    const nav = allNav.find((n) => n.to === clean);
    document.title = `${nav?.label ?? "Portal"} · Academic Pavilion`;
  }, [clean]);

  if (clean === "/portal") return <Overview />;
  if (clean === "/portal/students") return <Students />;
  const student = matchPath("/portal/students/:id", clean);
  if (student) return <StudentDetail key={student.id} id={student.id} />;
  if (clean === "/portal/graduation") return <GraduationNysc />;
  if (clean === "/portal/integrations") return <Integrations />;
  if (clean === "/portal/users") return <UsersPermissions />;
  if (clean === "/portal/studio") return <StudioHome />;
  if (clean === "/portal/subscription") return <SubscriptionChoose />;
  if (clean === "/portal/subscription/review") return <SubscriptionReview />;
  if (clean === "/portal/subscription/percentage") return <SubscriptionPercentage />;
  const edit = matchPath("/portal/studio/edit/:id", clean);
  if (edit) return <StudioEditor pageId={edit.id} />;
  const mod = allNav.find((n) => n.to === clean && MODULE_IDS.has(n.id));
  if (mod) return <ModulePage key={mod.id} moduleKey={mod.id} />;
  return <NotFound />;
}

function Routes(): ReactElement {
  const path = useLocation();
  if (path === "/login") return <Login />;
  if (path === "/recover") return <Recover />;
  if (path === "/onboarding") return <Onboarding />;
  if (path === "/portal" || path.startsWith("/portal/") || path === "/student" || path.startsWith("/student/")) return <PortalGuard path={path} />;
  return <PublicSite path={path} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes />
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}
