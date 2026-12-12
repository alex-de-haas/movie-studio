import { useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { PersonnelArtCard } from './PersonnelArtCard';
import { PersonnelInspectorView } from './PersonnelInspector';
import './personnel-action-card.css';

export interface PersonnelCardAction {
  id: string;
  label: string;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

type Props = ComponentProps<typeof PersonnelArtCard> & { actions: PersonnelCardAction[]; reverseInfo?: ReactNode; dragData?: { type: string; value: string }; onSelectShortcut?: () => void };

/** The small portrait opens a larger reversible card with contextual actions below it. */
export function PersonnelActionCard({person, role, compact = true, showExperience, activity, statusIcon, actions, reverseInfo, dragData, onSelectShortcut}: Props) {
  const [open, setOpen] = useState(false);
  const front = useRef<HTMLButtonElement>(null);
  const pointerGesture = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const dragging = useRef(false);
  // Inspection is already available by turning the enlarged card.
  const contextualActions = actions.filter(action => action.id !== 'details' && action.id !== 'inspect');
  return <>
    <div className="personnel-action-card"
      onPointerDown={event => { pointerGesture.current = { x: event.clientX, y: event.clientY, moved: event.button !== 0 }; }}
      onPointerMove={event => {
        const gesture = pointerGesture.current;
        if (gesture && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 6) gesture.moved = true;
      }}
      onPointerUp={event => {
        const gesture = pointerGesture.current;
        if (gesture && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 6) gesture.moved = true;
      }}
      onPointerCancel={() => { if (pointerGesture.current) pointerGesture.current.moved = true; }}>
      <div className="personnel-action-turn">
        <button type="button" ref={front} className="personnel-action-front" aria-label={`Show actions for ${person.name}`} aria-haspopup="dialog" aria-expanded={open}
          aria-keyshortcuts={onSelectShortcut ? 'Shift+Enter' : undefined}
          title={dragData ? 'Drag to the screenplay desk. Shift+Enter selects this writer; click to inspect.' : undefined}
          onKeyDown={event => { if (onSelectShortcut && event.shiftKey && event.key === 'Enter') { event.preventDefault(); onSelectShortcut(); } }}
          draggable={Boolean(dragData)}
        onDragStart={event => {
          if (!dragData) { event.preventDefault(); return; }
          dragging.current = true;
          if (pointerGesture.current) pointerGesture.current.moved = true;
          event.dataTransfer.setData(dragData.type, dragData.value);
          event.dataTransfer.effectAllowed = 'copy';
          // Snapshot only the portrait: capturing the 3D turn container can include its reverse.
          const portrait = event.currentTarget.querySelector<HTMLElement>('.personnel-art-card');
          if (portrait) {
            const rect = event.currentTarget.getBoundingClientRect();
            const preview = portrait.cloneNode(true) as HTMLElement;
            Object.assign(preview.style, { position: 'fixed', left: '-10000px', top: '0', width: `${rect.width}px`, height: `${rect.height}px`, transform: 'none', pointerEvents: 'none' });
            preview.setAttribute('aria-hidden', 'true');
            document.body.append(preview);
            event.dataTransfer.setDragImage(preview, Math.max(0, Math.min(rect.width, event.clientX - rect.left)), Math.max(0, Math.min(rect.height, event.clientY - rect.top)));
            setTimeout(() => preview.remove(), 0);
          }
        }}
          onDragEnd={() => { dragging.current = false; if (pointerGesture.current) pointerGesture.current.moved = true; }}
          onClick={event => {
            if (dragging.current || (event.detail !== 0 && pointerGesture.current?.moved)) { event.preventDefault(); return; }
            setOpen(true);
          }}>
          <PersonnelArtCard person={person} role={role} compact={compact} showExperience={showExperience} activity={activity} statusIcon={statusIcon}/>
        </button>
      </div>
    </div>
    {open && <PersonnelInspectorView personId={person.id} open onClose={() => setOpen(false)} origin={front}
      front={<PersonnelArtCard person={person} role={role} showExperience activity={activity} statusIcon={statusIcon}/>}
      footer={<>
        {reverseInfo && <div className="personnel-context-info">{reverseInfo}</div>}
        {contextualActions.length > 0 && <div className="personnel-context-actions" role="group" aria-label={`Actions for ${person.name}`}>
          {contextualActions.map(action => <button type="button" key={action.id} disabled={action.disabled} data-destructive={action.destructive || undefined} onClick={() => {
            setOpen(false);
            // Let the inspection dialog release its focus trap before opening the next flow.
            requestAnimationFrame(action.onSelect);
          }}>{action.label}</button>)}
        </div>}
      </>}/>}
  </>;
}
