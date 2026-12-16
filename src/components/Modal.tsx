import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './PixelArt';

export default function Modal({ children, onClose, title, className = '' }: { children: ReactNode; onClose: () => void; title: string; className?: string }) {
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusables = () => dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea, select, a[href], [tabindex="0"]');
    const first = focusables()?.[0];
    first?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab') return;
      const elements = focusables();
      if (!elements?.length) return;
      const start = elements[0];
      const end = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === start) { event.preventDefault(); end.focus(); }
      if (!event.shiftKey && document.activeElement === end) { event.preventDefault(); start.focus(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => { window.removeEventListener('keydown', handleKey); previous?.focus(); };
  }, [onClose]);

  return <div className={`modal-backdrop ${className}`} onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={dialog} className="modal-dialog" role="dialog" aria-modal="true" aria-label={title}>
      <button className="modal-close icon-button" onClick={onClose} aria-label="Закрыть"><Icon name="close" /></button>
      {children}
    </div>
  </div>;
}