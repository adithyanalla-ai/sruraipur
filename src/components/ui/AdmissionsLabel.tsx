export function AdmissionsLabel({ year, light = false, className = "" }: { year: string | number; light?: boolean; className?: string }) {
  return (
    <p className={`status-label ${light ? "status-label-light" : ""} ${className}`}>
      <span className="status-dot" aria-hidden="true" />
      Admissions Open {year}
    </p>
  );
}
