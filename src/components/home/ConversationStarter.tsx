import React from 'react';
import { StarterIntent } from '@/types/chat';
import { Heart, Smile, Sun, MessageCircle, ArrowUpRight } from 'lucide-react';

interface ConversationStarterProps {
  onSelectIntent: (intent: StarterIntent) => void;
}

const STARTER_OPTIONS: {
  intent: StarterIntent;
  title: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  { intent: 'listen', title: 'Listen to me', description: 'A safe space to let it out.', icon: <Heart size={19}/> },
  { intent: 'laugh', title: 'Make me laugh', description: 'A little lightness and fun.', icon: <Smile size={19}/> },
  { intent: 'encourage', title: 'Encourage me', description: 'Find one small next step.', icon: <Sun size={19}/> },
  { intent: 'anything', title: 'Surprise me', description: 'Let’s see where we go.', icon: <MessageCircle size={19}/> },
];

export const ConversationStarter: React.FC<ConversationStarterProps> = ({ onSelectIntent }) => (
  <section className="sunny-home-section my-7 sm:my-9" aria-labelledby="sunny-starter-heading">
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        <p className="sunny-section-eyebrow mb-1 text-[10px] font-bold uppercase tracking-[0.2em]">A LITTLE INSPIRATION</p>
        <h2 id="sunny-starter-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">What’s on your mind?</h2>
      </div>
      <span className="sunny-section-note hidden pb-1 text-xs sm:block">Choose a starting point</span>
    </div>
    <div className="grid grid-cols-2 gap-3 sm:gap-3.5 lg:gap-4">
      {STARTER_OPTIONS.map((item) => (
        <button
          key={item.intent}
          type="button"
          onClick={() => onSelectIntent(item.intent)}
          className="sunny-vibe-card group relative flex min-h-[112px] items-center gap-3 overflow-hidden rounded-[22px] p-3.5 text-left transition-all duration-200 hover:-translate-y-1 active:scale-[.98] sm:min-h-[122px] sm:p-4"
        >
          <span className="sunny-vibe-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px]">{item.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="sunny-vibe-title block text-[13px] font-semibold leading-snug sm:text-sm">{item.title}</span>
            <span className="sunny-vibe-description mt-1 block text-[11px] leading-relaxed sm:text-xs">{item.description}</span>
          </span>
          <ArrowUpRight size={15} className="sunny-vibe-arrow absolute right-3 top-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"/>
        </button>
      ))}
    </div>
  </section>
);
