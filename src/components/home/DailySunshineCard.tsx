import React, { useState } from 'react';
import { Sun } from 'lucide-react';

const DAILY_REMINDERS = [
  "You don't have to figure everything out today. One small step is enough.",
  'Taking a break is not giving up. It is giving yourself room to breathe.',
  'Be proud of yourself for showing up today, even in quiet, gentle ways.',
  "Whatever pace you are moving at right now is completely okay.",
  'You are allowed to take things one breath and one moment at a time.',
  "You don't have to carry the whole mountain today. Just the next gentle step.",
];

export const DailySunshineCard: React.FC = () => {
  // Starts on today's message; each tap on the sun shows the next one.
  const [index, setIndex] = useState(() => Math.floor(Date.now() / 86400000) % DAILY_REMINDERS.length);

  return (
    <section className="sunny-daily-reminder my-3 px-3 py-4 text-center" aria-label="Little reminder">
      <style>{`
        @keyframes sunny-note-in { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:none; } }
        .sunny-note { animation:sunny-note-in .5s ease both; text-shadow:0 0 10px rgba(255,216,77,.75),0 0 28px rgba(232,121,249,.55); }
        :root[data-theme='sunny-light'] .sunny-note { color:#4A2A73; text-shadow:0 0 14px rgba(255,190,40,.55); }
        .sunny-note-button:hover svg { transform:rotate(45deg) scale(1.12); }
        .sunny-note-button svg { transition:transform .3s ease; }
        @media (prefers-reduced-motion:reduce) { .sunny-note { animation:none; } .sunny-note-button svg { transition:none; } }
      `}</style>
      <button
        type="button"
        onClick={() => setIndex((i) => (i + 1) % DAILY_REMINDERS.length)}
        className="sunny-note-button mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD84D]"
        aria-label="Show another message"
        title="Tap for another message"
      >
        <Sun size={30} className="text-[#FFD84D] drop-shadow-[0_0_12px_rgba(255,216,77,.95)]" aria-hidden="true" />
      </button>
      <p key={index} aria-live="polite" className="sunny-note mx-auto max-w-xl text-3xl leading-snug text-[#FFF4CC] sm:text-4xl" style={{ fontFamily: 'Gabriola, Georgia, serif' }}>
        {DAILY_REMINDERS[index]}
      </p>
    </section>
  );
};
