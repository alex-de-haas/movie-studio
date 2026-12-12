import type { ComponentProps } from 'react';
import './staff-vacancy-card.css';

/** Matching empty personnel slots for the manager and the department staff hand. */
export function StaffVacancyCard({ label, className = '', ...props }: Omit<ComponentProps<'button'>, 'children'> & { label: string }) {
  return <button {...props} type="button" className={`staff-vacancy-card ${className}`}>
    <span className="staff-vacancy-plus" aria-hidden="true">＋</span>
    <span className="staff-vacancy-label">{label}</span>
  </button>;
}
