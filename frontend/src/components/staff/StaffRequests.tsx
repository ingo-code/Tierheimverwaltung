"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { buttonClasses } from "@/components/ui/Button";
import { ConfirmDeleteDialog } from "@/components/ui/ConfirmDeleteDialog";
import type { StaffRequest } from "@/lib/api/staffRequests";

type StaffRequestsProps = {
  requests: StaffRequest[];
  /** Server Actions: Konto freigeben (`false` = Anfrage gibt es nicht mehr) bzw. Anfrage löschen. */
  approve: (id: number) => Promise<boolean>;
  reject: (id: number) => Promise<void>;
};

/** Wartende Personal-Konten. Zeigt nur an, was Laravel liefert. */
export function StaffRequests({ requests, approve, reject }: StaffRequestsProps) {
  const [rejecting, setRejecting] = useState<StaffRequest | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function approveRequest({ id, name }: StaffRequest) {
    const approved = await approve(id);
    setNotice(approved ? null : `${name} wurde nicht freigegeben: Die Anfrage wurde inzwischen abgelehnt.`);
  }

  return (
    <>
      {notice && (
        <p role="alert" className="mb-4 rounded-md bg-surface p-6 text-body-md text-ink shadow-card">
          {notice}
        </p>
      )}
      {requests.length === 0 && (
        <p className="rounded-md bg-surface p-10 text-center text-body-md text-ink-muted shadow-card">Gerade wartet niemand auf eine Freigabe.</p>
      )}
      <ul className="flex flex-col gap-4">
        {requests.map((request) => (
          <li key={request.id} className="flex flex-wrap items-center gap-4 rounded-md bg-surface p-6 shadow-card">
            <div className="min-w-0 flex-1">
              <h2 className="text-title-md text-ink">{request.name}</h2>
              <p className="truncate text-body-md text-ink-muted">{request.email}</p>
            </div>
            <button type="button" aria-label={`${request.name} ablehnen`} onClick={() => setRejecting(request)} className={buttonClasses("ghost")}>
              Ablehnen
            </button>
            <form action={() => approveRequest(request)}>
              <ApproveButton name={request.name} />
            </form>
          </li>
        ))}
      </ul>
      {rejecting && (
        <ConfirmDeleteDialog
          title="Anfrage ablehnen?"
          text={`Die Anfrage von ${rejecting.name} (${rejecting.email}) wird gelöscht.`}
          confirmLabel="Anfrage löschen"
          onCancel={() => setRejecting(null)}
          onConfirm={async () => {
            await reject(rejecting.id);
            setRejecting(null);
          }}
        />
      )}
    </>
  );
}

function ApproveButton({ name }: { name: string }) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} aria-label={`${name} freigeben`} className={buttonClasses()}>
      {pending ? "Wird freigegeben …" : "Freigeben"}
    </button>
  );
}
