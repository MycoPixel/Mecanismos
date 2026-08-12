import type { ThemeChoice } from '../engine/useTheme';

const LABELS: Record<ThemeChoice, string> = {
  system: '🖥️ Sistema',
  light: '☀️ Claro',
  dark: '🌙 Oscuro',
};

interface ThemeToggleProps {
  choice: ThemeChoice;
  onCycle: () => void;
}

export function ThemeToggle({ choice, onCycle }: ThemeToggleProps) {
  return (
    <button
      className="theme-btn"
      onClick={onCycle}
      title="Cambiar tema (sistema → claro → oscuro)"
      aria-label={`Tema actual: ${LABELS[choice]}. Click para cambiar.`}
    >
      {LABELS[choice]}
    </button>
  );
}
