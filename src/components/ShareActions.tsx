import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang, ReactionModule } from '../engine/types';
import { enlaceCraftChoices } from '../engine/enlacecraft';
import { tr } from '../i18n/strings';
import { Icon } from './icons';

interface ShareActionsProps {
  reaction: ReactionModule;
  lang: Lang;
}

/** Copiar el enlace de la reacción y abrir sus dibujos editables en EnlaceCraft. */
export function ShareActions({ reaction, lang }: ShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  // Los enlaces sólo se arman con el menú abierto.
  const choices = useMemo(() => (open ? enlaceCraftChoices(reaction, lang) : []), [open, reaction, lang]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // sin permiso para el portapapeles: que se pueda copiar a mano
      window.prompt(tr('copyLinkManual', lang), window.location.href);
    }
  }

  return (
    <div className="share-row">
      <button className="action-btn" onClick={copyLink}>
        <Icon name="link" />
        <span aria-live="polite">{tr(copied ? 'linkCopied' : 'copyLink', lang)}</span>
      </button>

      <div className="menu" ref={menu}>
        <button className="action-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="open" />
          {tr('openInEnlaceCraft', lang)}
        </button>
        {open && (
          <ul className="menu-list">
            {choices.map((choice) => (
              <li key={choice.href}>
                <a href={choice.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                  {choice.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
