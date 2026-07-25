"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronDown, CircleDot } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { updateContactMessageStatusAction } from "@/features/contact/actions/contact.action";
import type { ContactMessageTableRow } from "@/features/contact/types";
import { cn } from "@/lib/utils";

type ContactMessageStatus = ContactMessageTableRow["status"];

type ContactMessageStatusBadgeProps = {
  id: string;
  status: ContactMessageStatus;
};

const statusOptions = [
  {
    status: "NEW" as const,
    label: "خوانده‌نشده",
    icon: CircleDot,
  },
  {
    status: "READ" as const,
    label: "خوانده‌شده",
    icon: CheckCircle2,
  },
];

const statusLabels: Record<ContactMessageStatus, string> = {
  NEW: "خوانده‌نشده",
  READ: "خوانده‌شده",
};

export function ContactMessageStatusBadge({
  id,
  status,
}: ContactMessageStatusBadgeProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleStatusChange(nextStatus: ContactMessageStatus) {
    if (nextStatus === status || isPending) {
      return;
    }

    startTransition(async () => {
      const result = await updateContactMessageStatusAction({
        id,
        status: nextStatus,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("وضعیت پیام تغییر کرد");
      router.refresh();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="h-7 rounded-full p-0 hover:bg-transparent"
            disabled={isPending}
          />
        }
      >
        <Badge
          variant={status === "NEW" ? "default" : "outline"}
          className={cn(
            "h-7 cursor-pointer gap-1.5 px-3",
            status === "NEW" &&
              "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30 hover:bg-amber-500/20",
            status === "READ" &&
              "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10",
          )}
        >
          {statusLabels[status]}
          <ChevronDown className="size-3" aria-hidden="true" />
        </Badge>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {statusOptions.map((option) => {
          const Icon = option.icon;

          return (
            <DropdownMenuItem
              key={option.status}
              disabled={isPending || option.status === status}
              onClick={() => handleStatusChange(option.status)}
            >
              <Icon className="size-4" aria-hidden="true" />
              {option.label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
