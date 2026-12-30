export function Mark({ className, strokeWidth = 1.6 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={strokeWidth} className={className} aria-hidden="true">
      {[0, 60, 120].map((r) => <ellipse key={r} cx="24" cy="24" rx="5.6" ry="21" transform={`rotate(${r} 24 24)`} />)}
      <circle cx="24" cy="24" r="4.4" />
    </svg>
  );
}
export function Wordmark({ className = "" }: { className?: string }) {
  return <span translate="no" className={`font-display font-semibold tracking-[0.16em] ${className}`}>VELORIÉ</span>;
}
