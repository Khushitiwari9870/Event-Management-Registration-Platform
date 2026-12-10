"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff, Globe, Lock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FormAlert } from "@/components/ui/form";
import type { ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

type QuickAction = () => Promise<ActionState>;

export function EventActions({
  status,
  registrationsOpen,
  publishAction,
  unpublishAction,
  cancelAction,
  toggleRegistrationsAction,
  deleteAction,
}: {
  status: string;
  registrationsOpen: boolean;
  publishAction: QuickAction;
  unpublishAction: QuickAction;
  cancelAction: QuickAction;
  toggleRegistrationsAction: QuickAction;
  deleteAction: QuickAction;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<ActionState>({});
  const [confirmOpen, setConfirmOpen] = useState(false);

  function run(action: QuickAction, after?: () => void) {
    startTransition(async () => {
      const result = await action();
      setMessage(result);
      after?.();
    });
  }

  const isPublished = status === "PUBLISHED";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {message.error && (
        <div className="w-full">
          <FormAlert type="error">{message.error}</FormAlert>
        </div>
      )}
      {message.success && (
        <div className="w-full">
          <FormAlert type="success">{message.success}</FormAlert>
        </div>
      )}

      {isPublished ? (
        <Button
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() => run(unpublishAction)}
        >
          <EyeOff className="h-4 w-4" />
          Unpublish
        </Button>
      ) : status !== "CANCELLED" ? (
        <Button
          variant="secondary"
          size="sm"
          disabled={pending}
          onClick={() => run(publishAction)}
        >
          <Globe className="h-4 w-4" />
          Publish
        </Button>
      ) : null}

      {status !== "CANCELLED" && status !== "DRAFT" && (
        <Button
          variant={registrationsOpen ? "outline" : "subtle"}
          size="sm"
          disabled={pending}
          onClick={() => run(toggleRegistrationsAction)}
        >
          {registrationsOpen ? <Lock className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          {registrationsOpen ? "Close registrations" : "Reopen registrations"}
        </Button>
      )}

      {status !== "CANCELLED" && (
        <Button variant="ghost" size="sm" disabled={pending} onClick={() => run(cancelAction)}>
          Cancel event
        </Button>
      )}

      <Button variant="dangerOutline" size="sm" disabled={pending} onClick={() => setConfirmOpen(true)}>
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Delete this event?</DialogTitle>
        <DialogDescription>
          This permanently removes the event, its landing page, tickets and all registrations. This cannot be undone.
        </DialogDescription>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
            Keep event
          </Button>
          <Button
            variant="danger"
            loading={pending}
            onClick={() => run(deleteAction, () => setConfirmOpen(false))}
          >
            <Trash2 className="h-4 w-4" />
            Delete permanently
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    DRAFT: { label: "Draft", className: "bg-muted text-muted-foreground" },
    PUBLISHED: { label: "Published", className: "bg-success-soft text-success" },
    UNPUBLISHED: { label: "Unpublished", className: "bg-warning-soft text-warning" },
    CANCELLED: { label: "Cancelled", className: "bg-danger-soft text-danger" },
  };
  const item = config[status] ?? config.DRAFT;
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", item.className)}>
      {item.label}
    </span>
  );
}
