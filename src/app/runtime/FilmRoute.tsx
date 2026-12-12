import { useEffect, useState } from 'react';
import type { DepartmentId } from '@/domain/uiTypes';
import { useStudioStore } from '@/store/useStudioStore';
import { usePersistence } from '@/persistence/runtime';
import { FilmProjectPage } from './FilmProjectPage';
import { navigateConnected } from './navigation';
import './connected-studio.css';

export function FilmRoute({ onDepartment, onLaunch }: { onDepartment: (id: DepartmentId) => void; onLaunch: (id: string) => void }) {
  const { ui } = useStudioStore();
  const status = usePersistence(state => state.status);
  const name = usePersistence(state => state.workspace?.campaigns.find(c => c.id === state.workspace?.activeCampaignId)?.name) || 'Your studio';
  const [pathname, setPathname] = useState(location.pathname);
  useEffect(() => {
    const update = () => setPathname(location.pathname);
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  const project = [...ui.timeline, ...ui.archivedProjects].find(item => `/film/${encodeURIComponent(item.projectId)}` === pathname);
  return <section className="cs-root" aria-label="Film dossier">
    <nav className="cs-navigation" aria-label="Project navigation"><button onClick={() => navigateConnected('/desk')}>Production plan</button></nav>
    {project ? <FilmProjectPage key={project.projectId} project={project} name={name} blocked={['error', 'conflict', 'loading'].includes(status)} onDepartment={onDepartment} onLaunch={onLaunch}/> : <div className="cs-heading"><div><h1>Project unavailable</h1><p>This film does not belong to the active campaign.</p><button className="cs-primary" onClick={() => navigateConnected('/desk')}>Return to production plan</button></div></div>}
  </section>;
}
