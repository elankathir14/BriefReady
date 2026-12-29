import type { ReactNode } from "react";
import {
  CLASSIFICATION_META,
  PRIORITY_META,
} from "../../config/classificationMeta";
import type {
  ClarificationPriority,
  RequirementClassification,
} from "../../types/analysis";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "./Icons";

interface BadgeProps {
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function Badge({ children, icon, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${className}`}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}

export function ClassificationIcon({
  classification,
  className = "h-3.5 w-3.5",
}: {
  classification: RequirementClassification;
  className?: string;
}) {
  if (classification === "confirmed") {
    return <CheckCircleIcon className={className} />;
  }
  if (classification === "unclear") {
    return <AlertTriangleIcon className={className} />;
  }
  return <XCircleIcon className={className} />;
}

export function ClassificationBadge({
  classification,
  labelOverride,
}: {
  classification: RequirementClassification;
  labelOverride?: string;
}) {
  const meta = CLASSIFICATION_META[classification];
  return (
    <Badge
      className={meta.badgeClassName}
      icon={<ClassificationIcon classification={classification} />}
    >
      {labelOverride ?? meta.label}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: ClarificationPriority }) {
  const meta = PRIORITY_META[priority];
  const icon =
    priority === "high" ? (
      <XCircleIcon className="h-3.5 w-3.5" />
    ) : priority === "medium" ? (
      <AlertTriangleIcon className="h-3.5 w-3.5" />
    ) : (
      <CheckCircleIcon className="h-3.5 w-3.5" />
    );

  return (
    <Badge className={meta.badgeClassName} icon={icon}>
      {meta.label} priority
    </Badge>
  );
}
