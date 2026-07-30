type LoadingSpinnerProps = {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeClass = {
  sm: "h-6 w-6 border-2",
  md: "h-10 w-10 border-[3px]",
  lg: "h-14 w-14 border-4",
};

export function LoadingSpinner({
  label,
  size = "md",
  className = "",
}: LoadingSpinnerProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className={`animate-spin rounded-full border-amber-500/30 border-t-amber-400 ${sizeClass[size]}`}
        aria-hidden
      />
      {label ? (
        <p className="text-sm font-medium text-zinc-400">{label}</p>
      ) : null}
    </div>
  );
}
