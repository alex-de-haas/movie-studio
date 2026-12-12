import { experienceThreshold } from '@/domain/personnelExperience';
import { useEffect, useState } from 'react';
import { useStudioStore } from '@/store/useStudioStore';
import type { StageCompletionStaffDelta } from '@/domain/uiTypes';
import { calculateAgeAtDate } from '@/domain/employeeMarket';
import { PersonnelActionCard } from '@/components/employee/PersonnelActionCard';
import { usePersonnelInspector } from '@/components/employee/PersonnelInspector';
import { completionExperienceFrame } from './completionExperience';

export function CompletionStaffCard({ delta, date }: { delta: StageCompletionStaffDelta; date: string }) {
  const inspect = usePersonnelInspector();
  const employee = useStudioStore(state => state.employeeMarket.find(person => person.id === delta.staffId));
  const [frame, setFrame] = useState(() => completionExperienceFrame(delta, 0));
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let request = 0;
    const finish = () => { cancelAnimationFrame(request); setFrame(completionExperienceFrame(delta, Infinity)); };
    const started = performance.now();
    const tick = (now: number) => {
      const next = completionExperienceFrame(delta, now - started);
      setFrame(next);
      if (!next.done) request = requestAnimationFrame(tick);
    };
    if (motion.matches) finish(); else request = requestAnimationFrame(tick);
    const change = () => { if (motion.matches) finish(); };
    motion.addEventListener('change', change);
    return () => { cancelAnimationFrame(request); motion.removeEventListener('change', change); };
  }, [delta]);
  const role = employee?.roleKind === 'manager' ? 'Department manager' : employee?.roleKind === 'screenwriter' ? 'Screenwriter' : delta.role;
  const person = {
    ...employee, id: delta.staffId, name: delta.name, gender: delta.gender,
    age: employee ? calculateAgeAtDate(date, employee.birthDate) : 0,
    dailyCost: employee?.dailyCost ?? 0, level: frame.level,
    experience: Math.round(frame.experience), experienceToNextLevel: delta.experienceCurve === "linear" ? experienceThreshold(frame.level) : delta.experienceToNextLevel,
  };
  const leveled = frame.level > delta.levelBefore;
  return <div className="completion-person" data-level-up={leveled || undefined}>
    <PersonnelActionCard person={person} role={role} compact showExperience
      reverseInfo={`Experience earned · ${delta.levelBefore.toFixed(1)} → ${delta.levelAfter.toFixed(1)}`}
      actions={[{ id: 'details', label: 'View details', onSelect: () => inspect(delta.staffId) }]}/>
    <p className="completion-person-result" role="status">{leveled ? `Level up · ${frame.level.toFixed(1)}` : 'Experience gained'}</p>
  </div>;
}
