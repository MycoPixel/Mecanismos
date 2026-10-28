import type { ThemeChoice } from '../engine/useTheme';
import type { Lang } from '../engine/types';
import { tr, type UIKey } from '../i18n/strings';

const LABEL_KEY: Record<ThemeChoice, UIKey> = {
  system: 'themeSystem',
  light: 'themeLight',
  dark: 'themeDark',
};

interface ThemeToggleProps {
  choice: ThemeChoice;
  onCycle: () => void;
  lang: Lang;
}

export function ThemeToggle({ choice, onCycle, lang }: ThemeToggleProps) {
  const label = tr(LABEL_KEY[choice], lang);
  return (
    <button
      className="theme-btn"
      onClick={onCycle}
      title={tr('themeTitle', lang)}
      aria-label={`${tr('themeAria', lang)} ${label}. ${tr('themeAriaClick', lang)}`}
    >
      {label}
    </button>
  );
}
