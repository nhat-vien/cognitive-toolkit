import type { CSSProperties } from 'react';

/**
 * One line-icon set for the whole app (24px grid, 1.6px round stroke, currentColor),
 * so navigation and controls share a single visual style instead of mixed emoji.
 */
const PATHS = {
  sun: 'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  sunset: 'M3 18h18M6 21h12M12 4v2M5.6 7.6 7 9M17 9l1.4-1.4M3 14h2M19 14h2M8 14a4 4 0 0 1 8 0',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z',
  auto: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18M12 7l4.5 4.5M12 12l6 6',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',
  leaf: 'M5 19C5 10 9 5 19 4c0 9-4 14-12 14M6 19c2-4 5-7 9-10',
  compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM15.5 8.5l-2 5-5 2 2-5 5-2Z',
  chart: 'M4 20h16M7 20v-6M12 20V6M17 20v-9',
  wave: 'M3 9c2.5-3 4.5-3 7 0s4.5 3 7 0 3-2 4-1M3 15c2.5-3 4.5-3 7 0s4.5 3 7 0 3-2 4-1',
  pencil: 'M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4',
  sprout: 'M12 21v-8M12 13c0-4-3-6-7-6 0 4 3 6 7 6ZM12 11c0-3 2.5-5 6-5 0 3-2.5 5-6 5Z',
  chat: 'M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5',
  settings:
    'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z',
  logout: 'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10',
  shield: 'M12 3 5 6v5c0 4.5 3 8.5 7 10 4-1.5 7-5.5 7-10V6l-7-3Z',
  pill: 'M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7l-6 6ZM7.5 9.5l7 7',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.5 2',
  lock: 'M6 11h12v9H6v-9ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  steps: 'M4 20h4v-4h4v-4h4V8h4',
  grid: 'M4 4h7v7H4V4ZM13 4h7v7h-7V4ZM4 13h7v7H4v-7ZM13 13h7v7h-7v-7Z',
  clipboard: 'M9 4h6v3H9V4ZM7 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-1M9 12h6M9 16h6',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 12h.01',
  stethoscope: 'M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2M20 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  key: 'M14.5 9.5a4 4 0 1 1-3.4 6.1L9 17.5H7v2H5v-2.5l5.4-5.4a4 4 0 0 1 4.1-2.1ZM16 12h.01',
} as const;

export type HavenIconName = keyof typeof PATHS;

export function HavenIcon({
  name,
  size = 18,
  style,
}: {
  name: HavenIconName;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ flexShrink: 0, ...style }}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

const EMOJI_TO_ICON: Record<string, HavenIconName> = {
  '☀️': 'sun',
  '🌿': 'leaf',
  '🍃': 'wave',
  '🧭': 'compass',
  '📊': 'chart',
  '🌊': 'wave',
  '🌙': 'moon',
  '📝': 'pencil',
  '💭': 'pencil',
  '🌱': 'sprout',
  '💛': 'heart',
  '💬': 'chat',
  '🤝': 'users',
  '🛡️': 'shield',
  '💊': 'pill',
  '🕰️': 'clock',
  '🔒': 'lock',
  '🔐': 'key',
  '🪜': 'steps',
  '🧰': 'grid',
  '📋': 'clipboard',
  '✨': 'sparkle',
  '🎯': 'target',
  '🩺': 'stethoscope',
  '👤': 'user',
};

/** Renders "🛡️ Label" style text with the matching line icon in place of the emoji. */
export function IconLabel({ text, icon, size = 17 }: { text: string; icon?: string; size?: number }) {
  const source = icon ? `${icon} ${text}` : text;
  const emoji = Object.keys(EMOJI_TO_ICON).find((e) => source.startsWith(e));
  if (!emoji) return <>{source}</>;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '7px', minWidth: 0 }}>
      <HavenIcon name={EMOJI_TO_ICON[emoji]!} size={size} />
      <span style={{ minWidth: 0 }}>{source.slice(emoji.length).trimStart()}</span>
    </span>
  );
}
