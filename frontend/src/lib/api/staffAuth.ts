import { ApiError, apiFetch } from "./client";

/** Token in Laravel löschen – danach ist es auch als Kopie wertlos. */
export async function logOutStaff(): Promise<void> {
  await apiFetch("/api/staff/logout", { method: "POST" });
}

export async function isStaffTokenValid(): Promise<boolean> {
  try {
    await apiFetch("/api/staff/me");
    return true;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) return false;
    throw error;
  }
}
