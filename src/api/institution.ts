/**
 * Institution data service.
 * Every function returns a Promise of the typed shape the UI needs.
 * While VITE_USE_MOCKS !== "false" they resolve sample data from ./mock.
 * When the API is ready, set VITE_USE_MOCKS=false — the `request(...)` branch is already wired
 * to the routes in ./endpoints. If the real payload differs, adapt it here (and only here).
 */
import { USE_MOCKS, delay, request } from "./client";
import { endpoints } from "./endpoints";
import {
  buildStudentDetail, registryMock, graduationNyscMock, integrationsMock, moduleMocks, overviewMock, rolesMock, studentDetailsMock, studentsMock,
} from "./mock";
import type {
  RegistryOverview, GraduationNyscData, IntegrationsData, ModuleData, OverviewData, RolesData, StudentDetail, StudentSummary,
} from "./types";

/* -------------------------------------------------------------- Queries */
export const getOverview = (): Promise<OverviewData> =>
  USE_MOCKS ? delay(overviewMock) : request<OverviewData>(endpoints.overview);

export const getRegistry = (): Promise<RegistryOverview> =>
  USE_MOCKS ? delay(registryMock, 200) : request<RegistryOverview>(`${endpoints.students}/overview`);

export const getStudents = (q?: string): Promise<StudentSummary[]> => {
  if (!USE_MOCKS) return request<StudentSummary[]>(endpoints.students, { query: { q } });
  const term = (q ?? "").trim().toLowerCase();
  const list = term ? studentsMock.filter((s) => `${s.name} ${s.matric} ${s.programme}`.toLowerCase().includes(term)) : studentsMock;
  return delay(list, 300);
};

export const getStudent = async (id: string): Promise<StudentDetail> => {
  if (!USE_MOCKS) return request<StudentDetail>(endpoints.student(id));
  const found = studentDetailsMock[id] ?? (studentsMock.find((s) => s.id === id) ? buildStudentDetail(studentsMock.find((s) => s.id === id)!) : undefined);
  if (!found) throw new Error("Student record not found in this institution.");
  return delay(found);
};

export const getGraduationNysc = (): Promise<GraduationNyscData> =>
  USE_MOCKS ? delay(graduationNyscMock) : request<GraduationNyscData>(endpoints.graduationNysc);

export const getIntegrations = (): Promise<IntegrationsData> =>
  USE_MOCKS ? delay(integrationsMock) : request<IntegrationsData>(endpoints.integrations);

export const getRoles = (): Promise<RolesData> =>
  USE_MOCKS ? delay(rolesMock) : request<RolesData>(endpoints.roles);

export const getModule = (key: string): Promise<ModuleData> => {
  if (!USE_MOCKS) return request<ModuleData>(endpoints.module(key));
  const m = moduleMocks[key];
  return m ? delay(m, 350) : Promise.reject(new Error(`Unknown module "${key}"`));
};

/* ------------------------------------------------------------ Mutations */
export interface MutationResult { ok: true; reference?: string }
const done = (reference?: string): Promise<MutationResult> => delay({ ok: true as const, reference }, 600);

export const referRecordCorrection = (studentId: string, payload: { field: string; reason: string }): Promise<MutationResult> =>
  USE_MOCKS ? done(`COR-${Math.floor(1000 + Math.random() * 9000)}`) : request(endpoints.studentCorrection(studentId), { method: "POST", body: payload });

export const uploadNyscList = (file: File): Promise<MutationResult> => {
  if (USE_MOCKS) return done();
  const form = new FormData();
  form.append("file", file);
  return request(endpoints.nyscUpload, { method: "POST", body: form });
};

export const submitNyscList = (cohort: string): Promise<MutationResult> =>
  USE_MOCKS ? done() : request(endpoints.nyscSubmit, { method: "POST", body: { cohort } });

export const saveIntegrationDraft = (categoryId: string, payload: { financeContact: string; scope: string }): Promise<MutationResult> =>
  USE_MOCKS ? done() : request(endpoints.integrationDraft(categoryId), { method: "PUT", body: payload });

export const requestAccessChange = (payload: { userId: string; role: string; scope: string; reason: string }): Promise<MutationResult> =>
  USE_MOCKS ? done(`ACC-${Math.floor(1000 + Math.random() * 9000)}`) : request(endpoints.accessChange, { method: "POST", body: payload });

export const inviteUser = (payload: { email: string; role: string; scope: string }): Promise<MutationResult> =>
  USE_MOCKS ? done() : request(endpoints.inviteUser, { method: "POST", body: payload });
