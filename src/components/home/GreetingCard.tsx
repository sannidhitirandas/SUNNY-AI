import React from 'react';
import { MessageCircle, Sparkles } from 'lucide-react';
import { AppCard } from '../ui/AppCard';
import { AppButton } from '../ui/AppButton';
import { SunnySun } from '@/components/brand/SunnySun';

interface GreetingCardProps {
  displayName?: string;
  onTalkPress: () => void;
}

function SunnySunArtwork() {
  return (
    <div aria-hidden="true" className="sunny-hero-art relative mx-auto flex h-40 w-full max-w-[270px] items-center justify-center sm:h-48 sm:max-w-[320px] lg:h-64 lg:max-w-[360px]">
      <SunnySun className="relative z-10 h-full w-full" />
      <span className="absolute right-[5%] top-[16%] z-20 rounded-2xl border border-white/85 bg-white/65 px-3 py-2 text-[10px] font-semibold text-[#8C65BE] shadow-[0_8px_20px_rgba(132,103,164,.12)] backdrop-blur-xl">
        <Sparkles size={12} className="mr-1 inline" /> Here for you
      </span>
    </div>
  );
}

export const GreetingCard: React.FC<GreetingCardProps> = ({
  displayName = 'sunshine',
  onTalkPress,
}) => {
  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  return (
    <AppCard elevated className="sunny-home-hero relative isolate overflow-hidden rounded-[30px] p-5 sm:p-7 lg:p-9">
      <div className="relative z-10 grid items-center gap-2 lg:grid-cols-[1.12fr_.88fr] lg:gap-6">
        <div className="relative z-20">
          <span className="sunny-home-eyebrow inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em]">
            <Sparkles size={14} /> YOUR LITTLE CORNER OF SUNSHINE
          </span>
          <h2 className="mt-4 max-w-[620px] text-[2.15rem] font-semibold leading-[1.08] tracking-[-.045em] sm:text-5xl lg:text-[3.35rem]">
            {greeting}, {displayName || 'sunshine'}.
          </h2>
          <p className="mt-3 max-w-[460px] text-sm leading-relaxed sm:text-base">
            What’s the first little win we can make happen today?
          </p>
          <div className="mt-5 sm:mt-7">
            <AppButton
              title="Talk to Sunny"
              onPress={onTalkPress}
              variant="primary"
              size="large"
              icon={<MessageCircle size={18} className="text-white" />}
              className="sunny-purple-cta w-full shadow-[0_8px_28px_rgba(155,114,242,0.28)] sm:w-auto sm:min-w-[190px]"
            />
          </div>
        </div>
        <SunnySunArtwork />
      </div>
    </AppCard>
  );
};
