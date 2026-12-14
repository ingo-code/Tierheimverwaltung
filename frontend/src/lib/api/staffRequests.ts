import { apiFetch, type ApiResult } from "./client";

/** Selbst registriertes Personal, das auf Freigabe wartet – entspricht App\Http\Resources\StaffResource. */
export type StaffRequest = { id: number; name: string; email: string };

export async function listStaffRequests(): Promise<StaffRequest[]> {
  const result = await apiFetch<{ data: StaffRequest[] }>("/api/staff/requests");
  if (!result.ok) throw new Error("Unerwartete Validierungsantwort bei den Personal-Anfragen");
  return result.data.data;
}

export async function approveStaff(id: number): Promise<ApiResult<unknown>> {
  return apiFetch(`/api/staff/requests/${id}/approve`, { method: "POST" });
}

export async function rejectStaff(id: number): Promise<ApiResult<unknown>> {
  return apiFetch(`/api/staff/requests/${id}`, { method: "DELETE" });
}
