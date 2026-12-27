import { Moon, Sun, Waves } from 'lucide-react';
import type { TankMood } from './UnderwaterEffectsCanvas';

interface TankMoodToggleProps {
  mood: TankMood;
  onChange: (mood: TankMood) => void;
}

const MOODS: Array<{ id: TankMood; label: string; icon: typeof Sun }> = [
  { id: 'sunlit', label: 'Sunlit Reef', icon: Sun },
  { id: 'azure', label: 'Royal Azure', icon: Waves },
  { id: 'moonlight', label: 'Moonlight', icon: Moon },
];

export function TankMoodToggle({ mood, onChange }: TankMoodToggleProps) {
  return (
    <div
      className="inline-flex items-center gap-1 p-1 rounded-xl glass-panel border border-sky-300/18"
      role="group"
      aria-label="Tank lighting mood"
    >
      {MOODS.map((item) => {
        const Icon = item.icon;
        const active = mood === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7FD1FF] ${
              active
                ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                : 'text-[#A9CBEB] hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
