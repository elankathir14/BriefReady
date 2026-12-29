interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-6 w-6" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="24" height="24" rx="5" fill="#171717" />
      <path
        d="M6.5 8h11"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M6.5 12h8"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M6.5 16h5"
        stroke="#818CF8"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
