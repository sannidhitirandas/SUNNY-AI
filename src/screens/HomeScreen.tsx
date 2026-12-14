import React from 'react';

import { useAuth } from '@/context/AuthContext';
import { usePreferences } from '@/context/PreferencesContext';
import { useChat } from '@/context/ChatContext';
import type { ChatEntrySource } from '@/lib/chatEntry';
import { StarterIntent } from '@/types/chat';

import { SunnyLogo } from '@/components/brand/SunnyLogo';
import { GreetingCard } from '@/components/home/GreetingCard';
import { ConversationStarter } from '@/components/home/ConversationStarter';
import { DailySunshineCard } from '@/components/home/DailySunshineCard';
import { RecentConversations } from '@/components/home/RecentConversations';

import { Settings, Sparkles, MessageCircle, Bookmark, ArrowUpRight } from 'lucide-react';

interface HomeScreenProps {
  onNavigateToTab: (
    tab: 'home' | 'chat' | 'memories' | 'settings'
  ) => void;
  onEnterChat: (entry: ChatEntrySource) => Promise<void>;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onNavigateToTab,
  onEnterChat,
}) => {
  const { user } = useAuth();
  const { preferences } = usePreferences();
  const { messages } = useChat();

  const displayName =
    preferences.preferredName || user?.displayName || 'sunshine';

  const handleTalkToSunny = () => {
    void onEnterChat({ source: 'normal' });
  };

  const handleSelectIntent = async (intent: StarterIntent) => {
    await onEnterChat({
      source: 'vibe',
      selectedVibe: intent,
    });
  };

  const lastMessage =
    messages.length > 0 ? messages[messages.length - 1] : undefined;

  return (
    <div className="sunny-home-screen relative isolate w-full max-w-none flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 pb-8 sm:px-6 sm:py-5 sm:pb-10 lg:px-10 xl:px-14">
      <style>{`
        .sunny-home-screen {
          --sunny-home-ink: #352542;
          --sunny-home-muted: #786B87;
          --sunny-home-purple: #9868D9;
          --sunny-home-border: rgba(255,255,255,.82);
          color: var(--sunny-home-ink);
          background:
            radial-gradient(ellipse at 12% 4%, rgba(255,255,255,.96), transparent 33%),
            radial-gradient(ellipse at 88% 18%, rgba(224,211,255,.92), transparent 38%),
            radial-gradient(ellipse at 48% 100%, rgba(220,235,255,.82), transparent 42%),
            linear-gradient(135deg,#F8F0FC 0%,#F4ECFA 45%,#EAF0FF 100%) !important;
        }
        .sunny-home-screen .sunny-home-content {
          width: 100%;
          max-width: 1080px;
          margin: 0 auto;
        }
        .sunny-home-screen .sunny-home-header {
          padding: 12px 15px;
          border: 1px solid rgba(255,255,255,.82);
          border-radius: 24px;
          background: rgba(255,255,255,.48);
          -webkit-backdrop-filter: blur(22px) saturate(1.15);
          backdrop-filter: blur(22px) saturate(1.15);
          box-shadow: 0 10px 34px rgba(93,67,121,.08), inset 0 1px 0 rgba(255,255,255,.92);
        }
        .sunny-home-screen .sunny-home-brand-mark {
          border: 1px solid rgba(255,255,255,.9) !important;
          background: linear-gradient(145deg,rgba(255,255,255,.94),rgba(238,225,255,.78)) !important;
          box-shadow: 0 8px 24px rgba(132,99,166,.13) !important;
        }
        .sunny-home-screen .sunny-home-header h1 { color:#382747 !important; }
        .sunny-home-screen .sunny-home-header p { color:#81738F !important; }
        .sunny-home-screen .sunny-home-header .sunny-ai-badge {
          color:#8658C3 !important;
          border-color:rgba(165,123,218,.22) !important;
          background:rgba(255,255,255,.62) !important;
        }
        .sunny-home-screen .sunny-home-settings {
          color:#7651A7 !important;
          border:1px solid rgba(255,255,255,.92) !important;
          background:rgba(255,255,255,.72) !important;
          box-shadow:0 5px 16px rgba(103,76,135,.08);
        }
        .sunny-home-screen .sunny-home-settings:hover {
          background:#fff !important;
          border-color:rgba(160,119,211,.38) !important;
          color:#68429D !important;
        }
        .sunny-home-screen .sunny-home-hero {
          position:relative;
          min-height:280px;
          padding:clamp(22px,4vw,38px) !important;
          border:1px solid rgba(255,255,255,.94) !important;
          border-radius:34px !important;
          background:
            radial-gradient(circle at 82% 35%,rgba(224,205,255,.65),transparent 31%),
            linear-gradient(125deg,rgba(255,255,255,.94) 0%,rgba(247,237,255,.9) 49%,rgba(229,237,255,.93) 100%) !important;
          box-shadow:0 22px 58px rgba(106,79,137,.13),inset 0 1px 0 rgba(255,255,255,.98) !important;
          -webkit-backdrop-filter:blur(24px);
          backdrop-filter:blur(24px);
        }
        .sunny-home-screen .sunny-home-hero::after {
          content:"";
          position:absolute;
          width:240px;
          height:240px;
          right:8%;
          top:8%;
          border-radius:999px;
          background:rgba(190,163,244,.20);
          filter:blur(48px);
          pointer-events:none;
        }
        .sunny-home-screen .sunny-home-hero h2 { color:#382747 !important; }
        .sunny-home-screen .sunny-home-hero p { color:#756783 !important; }
        .sunny-home-screen .sunny-home-hero .sunny-home-eyebrow {
          color:#8D62C7 !important;
          letter-spacing:.17em;
        }
        .sunny-home-screen .sunny-hero-art {
          z-index:1;
          min-height:190px;
          filter:drop-shadow(0 16px 22px rgba(132,103,164,.13));
        }
        .sunny-home-screen .sunny-hero-art::before {
          content:"";
          position:absolute;
          width:76%;
          aspect-ratio:1;
          border-radius:999px;
          background:radial-gradient(circle,rgba(255,255,255,.96),rgba(231,216,255,.52) 55%,rgba(220,232,255,0) 74%);
          filter:blur(2px);
        }
        .sunny-home-screen .sunny-purple-cta,
        .sunny-home-screen .sunny-purple-cta button {
          color:#fff !important;
          border:1px solid rgba(255,255,255,.45) !important;
          background:linear-gradient(120deg,#A875E6 0%,#8C62D1 100%) !important;
          box-shadow:0 10px 24px rgba(142,98,209,.27) !important;
        }
        .sunny-home-screen .sunny-purple-cta:hover {
          filter:brightness(1.04);
          transform:translateY(-1px);
        }
        .sunny-home-screen .sunny-purple-cta svg { color:#fff !important; }
        .sunny-home-screen .sunny-home-quick-grid { margin-top:18px; margin-bottom:30px; }
        .sunny-home-screen .sunny-home-action-card {
          min-height:100px;
          border:1px solid rgba(255,255,255,.88) !important;
          border-radius:26px !important;
          background:rgba(255,255,255,.57) !important;
          box-shadow:0 12px 30px rgba(101,78,127,.09),inset 0 1px 0 rgba(255,255,255,.95) !important;
          -webkit-backdrop-filter:blur(20px);
          backdrop-filter:blur(20px);
        }
        .sunny-home-screen .sunny-home-action-card:hover {
          border-color:rgba(174,141,222,.52) !important;
          background:rgba(255,255,255,.78) !important;
          box-shadow:0 17px 36px rgba(101,78,127,.13) !important;
        }
        .sunny-home-screen .sunny-home-action-card > span:not(.sunny-home-action-icon) { color:#3E2D4D !important; }
        .sunny-home-screen .sunny-home-action-card > span:not(.sunny-home-action-icon) span { color:#83748F !important; }
        .sunny-home-screen .sunny-home-action-card .sunny-home-action-title { color:#3E2D4D !important; }
        .sunny-home-screen .sunny-home-action-card .sunny-home-action-copy { color:#83748F !important; }
        .sunny-home-screen .sunny-home-action-icon {
          color:#8D62C7 !important;
          border:1px solid rgba(255,255,255,.88);
          background:linear-gradient(145deg,#F4E9FF,#EDE8FF) !important;
          box-shadow:0 6px 16px rgba(133,100,179,.10);
        }
        .sunny-home-screen .sunny-home-action-icon--memory {
          color:#C17BAA !important;
          background:linear-gradient(145deg,#FBEAF4,#F2E8FB) !important;
        }
        .sunny-home-screen .sunny-home-action-arrow { color:#9A74CB !important; }
        .sunny-home-screen .sunny-home-section { margin-block:30px; }
        .sunny-home-screen .sunny-section-eyebrow {
          color:#9A70CC !important;
          letter-spacing:.18em;
        }
        .sunny-home-screen .sunny-home-section h2,
        .sunny-home-screen .sunny-home-section h3 { color:#3C2B4C !important; }
        .sunny-home-screen .sunny-section-note { color:#8A7B96 !important; }
        .sunny-home-screen .sunny-vibe-card {
          min-height:112px;
          border:1px solid rgba(255,255,255,.9) !important;
          border-radius:24px !important;
          background:rgba(255,255,255,.58) !important;
          box-shadow:0 10px 26px rgba(101,78,127,.08),inset 0 1px 0 rgba(255,255,255,.94) !important;
          -webkit-backdrop-filter:blur(18px);
          backdrop-filter:blur(18px);
        }
        .sunny-home-screen .sunny-vibe-card:hover {
          border-color:rgba(172,137,224,.54) !important;
          background:rgba(255,255,255,.82) !important;
          box-shadow:0 15px 32px rgba(101,78,127,.12) !important;
        }
        .sunny-home-screen .sunny-vibe-icon {
          color:#9269C9 !important;
          border:1px solid rgba(255,255,255,.9) !important;
          background:linear-gradient(145deg,#F5EAFF,#EDEBFF) !important;
        }
        .sunny-home-screen .sunny-vibe-card:nth-child(2) .sunny-vibe-icon { color:#C17EAD !important; background:linear-gradient(145deg,#FCEAF3,#F6E9FB) !important; }
        .sunny-home-screen .sunny-vibe-card:nth-child(3) .sunny-vibe-icon { color:#B18A54 !important; background:linear-gradient(145deg,#FFF4DB,#F9ECDD) !important; }
        .sunny-home-screen .sunny-vibe-title { color:#443351 !important; }
        .sunny-home-screen .sunny-vibe-description { color:#897B94 !important; }
        .sunny-home-screen .sunny-vibe-arrow { color:#A68AC9 !important; }
        .sunny-home-screen .sunny-daily-reminder {
          display:flex;
          align-items:center;
          gap:12px;
          margin:24px 0 !important;
          padding:17px 19px !important;
          border:1px solid rgba(255,255,255,.88);
          border-radius:22px;
          background:linear-gradient(115deg,rgba(255,255,255,.64),rgba(246,238,255,.62));
          box-shadow:0 9px 24px rgba(101,78,127,.06),inset 0 1px 0 rgba(255,255,255,.95);
        }
        .sunny-home-screen .sunny-reminder-icon { color:#A077D1; flex:none; }
        .sunny-home-screen .sunny-reminder-text { color:#71627F !important; }
        .sunny-home-screen .sunny-recent-card {
          border:1px solid rgba(255,255,255,.9) !important;
          border-radius:23px !important;
          background:rgba(255,255,255,.62) !important;
          box-shadow:0 10px 26px rgba(101,78,127,.08),inset 0 1px 0 rgba(255,255,255,.94) !important;
          -webkit-backdrop-filter:blur(18px);
          backdrop-filter:blur(18px);
        }
        .sunny-home-screen .sunny-recent-card:hover {
          background:rgba(255,255,255,.82) !important;
          border-color:rgba(172,137,224,.5) !important;
        }
        .sunny-home-screen .sunny-recent-card .sunny-recent-icon {
          color:#8F69C5 !important;
          background:linear-gradient(145deg,#F2E8FF,#EAEAFF) !important;
        }
        .sunny-home-screen .sunny-recent-card span { color:#907FA0 !important; }
        .sunny-home-screen .sunny-recent-card p { color:#71627F !important; }
        .sunny-home-screen .sunny-recent-label { color:#907FA0 !important; }
        .sunny-home-screen .sunny-recent-preview { color:#473653 !important; }
        .sunny-home-screen button:focus-visible,
        .sunny-home-screen [role="button"]:focus-visible {
          outline:2px solid #9D75D0;
          outline-offset:3px;
        }
        @media (max-width: 640px) {
          .sunny-home-screen .sunny-home-header { border-radius:21px; }
          .sunny-home-screen .sunny-home-hero { border-radius:28px !important; min-height:0; }
          .sunny-home-screen .sunny-hero-art { min-height:154px; }
          .sunny-home-screen .sunny-home-action-card { min-height:92px; padding:13px !important; }
          .sunny-home-screen .sunny-vibe-card { min-height:108px; padding:12px !important; }
        }
        @media (prefers-reduced-motion:reduce) {
          .sunny-home-screen *,
          .sunny-home-screen *::before,
          .sunny-home-screen *::after { scroll-behavior:auto !important; transition-duration:.01ms !important; }
        }
      `}</style>
      <div className="sunny-home-content">
        <header className="sunny-home-header mb-5 flex items-center justify-between py-2 sm:mb-7">
          <div className="flex items-center gap-3">
            <div className="sunny-home-brand-mark flex h-11 w-11 items-center justify-center rounded-2xl">
              <SunnyLogo size="small" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-white">Sunny</h1>
                <span className="sunny-ai-badge rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[.16em]">AI companion</span>
              </div>
              <p className="text-xs text-[#BFB0D8]">Your little corner of sunshine</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-[11px] font-medium text-[#C8B7E7] sm:inline-flex">
              <Sparkles size={13} className="sunny-shine" /> Here for you
            </span>
            <button
              type="button"
              onClick={() => onNavigateToTab('settings')}
              className="sunny-home-settings cursor-pointer rounded-xl p-2.5 transition-colors"
              aria-label="Open settings"
            >
              <Settings size={18} />
            </button>
          </div>
        </header>

        <GreetingCard
          displayName={displayName}
          onTalkPress={handleTalkToSunny}
        />

        <section className="sunny-home-quick-grid my-6 grid grid-cols-1 gap-3 sm:grid-cols-2" aria-label="Quick actions">
          <button
            type="button"
            onClick={handleTalkToSunny}
            className="sunny-home-action-card group relative flex min-h-[104px] items-center gap-4 overflow-hidden rounded-[24px] p-4 text-left transition-all hover:-translate-y-1 active:scale-[.99]"
          >
            <span className="sunny-home-action-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"><MessageCircle size={22}/></span>
            <span className="min-w-0 flex-1">
              <span className="sunny-home-action-title block text-sm font-bold">Start a new chat</span>
              <span className="sunny-home-action-copy mt-1 block text-xs leading-relaxed">A fresh conversation with Sunny</span>
            </span>
            <ArrowUpRight size={17} className="sunny-home-action-arrow shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"/>
          </button>
          <button
            type="button"
            onClick={() => onNavigateToTab('memories')}
            className="sunny-home-action-card group relative flex min-h-[104px] items-center gap-4 overflow-hidden rounded-[24px] p-4 text-left transition-all hover:-translate-y-1 active:scale-[.99]"
          >
            <span className="sunny-home-action-icon sunny-home-action-icon--memory flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"><Bookmark size={21}/></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-white">Memory vault</span>
              <span className="mt-1 block text-xs leading-relaxed text-[#CDBEE4]">Your moments, saved with care</span>
            </span>
            <ArrowUpRight size={17} className="sunny-home-action-arrow shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"/>
          </button>
        </section>

        <ConversationStarter onSelectIntent={handleSelectIntent} />

        <DailySunshineCard />

        <RecentConversations
          lastMessage={lastMessage}
          onResume={handleTalkToSunny}
        />
      </div>
    </div>
  );
};
