"use server";

import { refresh } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { approveStaff, rejectStaff } from "@/lib/api/staffRequests";

/** Gibt das Konto frei. `false`: Die Anfrage wurde inzwischen abgelehnt, es gibt nichts mehr freizugeben. */
export async function approveStaffAction(id: number): Promise<boolean> {
  const found = await unlessGone(approveStaff(id));
  refresh();
  return found;
}

export async function rejectStaffAction(id: number): Promise<void> {
  await unlessGone(rejectStaff(id));
  refresh();
}

/** 404 = jemand anderes hat die Anfrage gerade abgelehnt (`false`). */
async function unlessGone(request: Promise<unknown>): Promise<boolean> {
  try {
    await request;
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return false;
    throw error;
  }
}
