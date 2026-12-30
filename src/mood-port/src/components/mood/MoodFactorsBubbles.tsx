import React, { useMemo } from 'react';

interface MoodFactorsBubblesProps {
  factorCounts: Record<string, number>;
  maxItems?: number;
  privacy?: boolean;
}

// Simple bubble cloud: size ~ count, hue cycles; responsive and accessible
const MoodFactorsBubbles: React.FC<MoodFactorsBubblesProps> = ({ factorCounts, maxItems = 10, privacy = false }) => {
  const items = useMemo(() => {
    const entries = Object.entries(factorCounts).sort((a, b) => b[1] - a[1]).slice(0, maxItems);
    const max = entries.length ? Math.max(...entries.map(([, c]) => c)) : 0;
    const min = entries.length ? Math.min(...entries.map(([, c]) => c)) : 0;
    const range = Math.max(1, max - min);
    return entries.map(([label, count], idx) => {
      const t = (count - min) / range; // 0..1
      const size = 44 + Math.round(t * 48); // 44..92px
      const hue = Math.round(260 - t * 160); // purple->teal
      const bg = `hsla(${hue}, 85%, ${privacy ? 35 : 55}%, 0.18)`;
      const border = `hsla(${hue}, 70%, 50%, 0.55)`;
      const fg = `hsla(${hue}, 85%, 60%, 1)`;
      return { key: label + idx, label, masked: privacy ? '••••••' : label, count: privacy ? undefined : count, size, bg, border, fg };
    });
  }, [factorCounts, maxItems, privacy]);

  if (!items.length) {
    return (
      <div className="text-center py-6 text-sm text-gray-500 dark:text-gray-400">Нет данных о факторах</div>
    );
  }

  return (
    <div className="relative w-full">
      <div className="flex flex-wrap gap-2">
        {items.map(({ key, label, masked, count, size, bg, border, fg }) => (
          <div
            key={key}
            className="flex flex-col items-center justify-center rounded-full shadow-sm"
            style={{ width: size, height: size, backgroundColor: bg, border: `1px solid ${border}` }}
            title={`${label}${count !== undefined ? ` — ${count}` : ''}`}
            aria-label={`${label}${count !== undefined ? ` — ${count}` : ''}`}
          >
            <span className="text-[10px] font-medium text-center leading-tight px-1" style={{ color: fg }}>
              {masked}
            </span>
            {count !== undefined && (
              <span className="text-[10px] mt-0.5 px-1 rounded-full bg-white/70 dark:bg-gray-900/40 text-gray-700 dark:text-gray-200">
                {count}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default MoodFactorsBubbles;


