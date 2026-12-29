import type { ReactNode } from "react";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoIcon,
  XCircleIcon,
} from "./Icons";

type NoticeTone = "info" | "warning" | "error" | "success";

interface NoticeBannerProps {
  tone: NoticeTone;
  title: string;
  children: ReactNode;
  action?: ReactNode;
  role?: "status" | "alert";
}

const TONE_CLASSES: Record<NoticeTone, string> = {
  info: "border-border border-l-accent bg-accent-soft/50 text-accent",
  warning: "border-border border-l-unclear bg-unclear-bg/70 text-unclear",
  error: "border-border border-l-missing bg-missing-bg/70 text-missing",
  success: "border-border border-l-confirmed bg-confirmed-bg/70 text-confirmed",
};

function ToneIcon({ tone }: { tone: NoticeTone }) {
  switch (tone) {
    case "warning":
      return <AlertTriangleIcon className="mt-0.5 h-4 w-4" />;
    case "error":
      return <XCircleIcon className="mt-0.5 h-4 w-4" />;
    case "success":
      return <CheckCircleIcon className="mt-0.5 h-4 w-4" />;
    default:
      return <InfoIcon className="mt-0.5 h-4 w-4" />;
  }
}

export function NoticeBanner({
  tone,
  title,
  children,
  action,
  role = tone === "error" ? "alert" : "status",
}: NoticeBannerProps) {
  return (
    <div
      role={role}
      className={`flex flex-col gap-3 rounded-md border border-l-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between ${TONE_CLASSES[tone]}`}
    >
      <div className="flex items-start gap-2.5">
        <ToneIcon tone={tone} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">{title}</p>
          <div className="mt-1 text-xs leading-relaxed text-text-secondary">
            {children}
          </div>
        </div>
      </div>
      {action ? <div className="shrink-0 sm:pl-4">{action}</div> : null}
    </div>
  );
}
