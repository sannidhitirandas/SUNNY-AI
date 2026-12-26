import React from 'react';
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
  const dayIndex = Math.floor(Date.now() / 86400000) % DAILY_REMINDERS.length;

  return (
    <section
      className="sunny-daily-reminder relative my-3 overflow-hidden rounded-3xl border border-[#FFD84D]/45 px-5 py-6 text-center"
      style={{
        background: 'radial-gradient(ellipse at 50% 0%, rgba(255,216,77,.28), transparent 65%), linear-gradient(145deg,#3B1F66,#25103F)',
        boxShadow: '0 0 24px rgba(255,216,77,.22), inset 0 1px 0 rgba(255,255,255,.12)',
      }}
      aria-label="Little reminder"
    >
      <Sun size={30} className="mx-auto mb-2 text-[#FFD84D] drop-shadow-[0_0_10px_rgba(255,216,77,.8)]" aria-hidden="true" />
      <p className="mx-auto max-w-xl text-2xl leading-snug text-[#FFF4CC] sm:text-3xl" style={{ fontFamily: 'Gabriola, Georgia, serif' }}>
        {DAILY_REMINDERS[dayIndex]}
      </p>
    </section>
  );
};
