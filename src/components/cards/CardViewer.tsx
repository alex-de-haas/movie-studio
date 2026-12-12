import * as Dialog from '@radix-ui/react-dialog';
import { RotateCw, X } from 'lucide-react';
import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { reverseCardClick } from './reverseCardClick';
import './card-viewer.css';

/** Shared reversible inspection card; optional actions stay outside the turning faces. */
export function CardViewer({ open, onClose, title, front, back, borderColor = '#8da297', origin, compact = false, footer }: {
  open: boolean; onClose: () => void; title: string; front: ReactNode; back: ReactNode;
  compact?: boolean; footer?: ReactNode; borderColor?: string; origin?: { current: HTMLElement | null };
}) {
  const [flipped, setFlipped] = useState(false);
  const face = useRef<HTMLButtonElement>(null);
  const reverse = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const gesture = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const turn = () => {
    setFlipped(value => !value);
    requestAnimationFrame(() => (flipped ? face : reverse).current?.focus({ preventScroll: true }));
  };
  return <Dialog.Root open={open} onOpenChange={value => { if (!value) onClose(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="card-viewer-overlay"/>
      <Dialog.Content className={`card-viewer${compact ? ' card-viewer--compact' : ''}`} style={{ '--viewer-border': borderColor } as CSSProperties}
        aria-describedby={undefined}
        onOpenAutoFocus={event => {
          event.preventDefault(); opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          setFlipped(false); face.current?.focus({ preventScroll: true });
        }}
        onEscapeKeyDown={event => { event.stopPropagation(); }}
        onCloseAutoFocus={event => { event.preventDefault(); const target = origin?.current ?? opener.current; if (target?.isConnected) target.focus({ preventScroll: true }); }}>
        <Dialog.Title className="sr-only">{title}</Dialog.Title>
        <Dialog.Close className="card-viewer-close" aria-label="Close card viewer"><X size={22} aria-hidden="true"/></Dialog.Close>
        <div className="card-viewer-stage" data-flipped={flipped} data-card-reversible="true"
          onPointerDown={event => { gesture.current = { x: event.clientX, y: event.clientY, moved: event.button !== 0 }; }}
          onPointerMove={event => { if (gesture.current && Math.hypot(event.clientX - gesture.current.x, event.clientY - gesture.current.y) > 6) gesture.current.moved = true; }}
          onPointerCancel={() => { if (gesture.current) gesture.current.moved = true; }}>
          <div className="card-viewer-turn">
            <button ref={face} type="button" className="card-viewer-front" aria-label={`Turn ${title} over to read details`} aria-hidden={flipped} tabIndex={flipped ? -1 : 0}
              onClick={event => { if (event.detail === 0 || !gesture.current?.moved) turn(); }}>{front}</button>
            <div ref={reverse} className="card-viewer-back" role="region" aria-label={`Details of ${title}. Click or press Enter to turn back.`} aria-hidden={!flipped} tabIndex={flipped ? 0 : -1}
              onClick={event => { if (!gesture.current?.moved) reverseCardClick(event, turn); }}
              onKeyDown={event => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); turn(); } }}>
              {back}
            </div>
          </div>
        </div>
        <button type="button" className="card-viewer-turn-label" onClick={turn}><RotateCw size={15} aria-hidden="true"/>{flipped ? 'Turn to front' : 'Turn to details'}</button>
        {footer && <div className="card-viewer-footer">{footer}</div>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
