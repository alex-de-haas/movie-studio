import { Repeat2 } from 'lucide-react';

export function ContinuousWritingMark({ label = 'Continuous writing' }: { label?: string }) {
  return <span className="sw-continuous-mark" role="img" aria-label={label} title={label}><Repeat2 size={16} aria-hidden="true"/></span>;
}
