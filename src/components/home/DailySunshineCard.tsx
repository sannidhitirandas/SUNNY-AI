import React from 'react';
import { Sparkles } from 'lucide-react';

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
    <section className="sunny-daily-reminder" aria-label="Little reminder">
      <Sparkles className="sunny-reminder-icon" size={18} />
      <p className="sunny-reminder-text text-xs leading-relaxed sm:text-sm">
        {DAILY_REMINDERS[dayIndex]}
      </p>
    </section>
  );
};
