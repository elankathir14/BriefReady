import { AlertTriangleIcon, CheckCircleIcon, CloseIcon } from "./Icons";

export interface ToastMessage {
  readonly id: number;
  readonly tone: "success" | "error";
  readonly text: string;
}

interface ToastNotificationProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastNotification({
  toast,
  onDismiss,
}: ToastNotificationProps) {
  if (!toast) return null;

  const isError = toast.tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live="polite"
      className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-2.5 rounded-md border bg-surface px-4 py-3 text-sm shadow-[0_8px_24px_rgba(23,23,23,0.12)] ${
        isError
          ? "border-missing-border border-l-2 border-l-missing text-missing-text"
          : "border-confirmed-border border-l-2 border-l-confirmed text-confirmed-text"
      }`}
    >
      {isError ? (
        <AlertTriangleIcon className="h-4 w-4" />
      ) : (
        <CheckCircleIcon className="h-4 w-4" />
      )}
      <span className="text-text-primary">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 cursor-pointer rounded p-1 text-text-muted hover:bg-surface-secondary hover:text-text-primary"
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
