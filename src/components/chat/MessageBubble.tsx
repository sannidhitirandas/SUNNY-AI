import { ChatMessage } from '@/types/chat';
import { BookmarkPlus, Check, Copy, FileText, MoreHorizontal, RotateCcw, Square, Volume2 } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { SunnyLogo } from '../brand/SunnyLogo';

interface MessageBubbleProps {
  message: ChatMessage;
  onRetry?: (id: string) => void;
  onSaveAsMemory?: (content: string) => void;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
}

const formatSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const MessageBubbleBase: React.FC<MessageBubbleProps> = ({
  message,
  onRetry,
  onSaveAsMemory,
  isFirstInGroup = true,
  isLastInGroup = true,
}) => {
  const isUser = message.role === 'user';
  const [saved, setSaved] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);

  const [reading, setReading] = useState(false);
  const readingRef = useRef(false);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  useEffect(() => () => { if (readingRef.current) window.speechSynthesis.cancel(); }, []);

  const toggleRead = () => {
    const wasReading = reading;
    window.speechSynthesis.cancel();
    readingRef.current = !wasReading;
    setReading(!wasReading);
    if (wasReading) return;
    const utterance = new SpeechSynthesisUtterance(message.content.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu, ''));
    utterance.onend = utterance.onerror = () => { readingRef.current = false; setReading(false); };
    window.speechSynthesis.speak(utterance);
  };

  const formatTime = (isoString: string) => {
    try {
      return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const clearLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const handleTouchStart = () => {
    longPressTriggered.current = false;
    clearLongPress();
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true;
      setMenuOpen(true);
    }, 500);
  };

  const handleSaveMemory = () => {
    if (onSaveAsMemory && !saved) {
      onSaveAsMemory(message.content);
      setSaved(true);
      setMenuOpen(false);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setMenuOpen(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access may be unavailable in some browser or app contexts.
    }
  };

  // Real-chat rhythm: tight inside a run of messages from the same sender,
  // a clear gap when the sender changes.
  const verticalSpacing = isFirstInGroup ? 'pt-3' : 'pt-0.5';
  const bottomSpacing = 'pb-0.5';

  if (isUser) {
    return (
      <div className={`flex w-full flex-col items-end px-4 sm:px-6 lg:px-10 ${verticalSpacing} ${bottomSpacing} animate-in fade-in slide-in-from-bottom-1 duration-200`}>
        <div className={`sunny-you-bubble max-w-[88%] border border-white/10 bg-gradient-to-br from-[#8B2BE2] to-[#D946EF] px-4 py-2.5 text-white shadow-[0_8px_24px_rgba(217,70,239,0.28)] sm:max-w-[min(70%,42rem)] sm:px-5 ${isFirstInGroup ? 'rounded-t-[22px]' : 'rounded-t-[15px]'} ${isLastInGroup ? 'rounded-br-md rounded-bl-[22px]' : 'rounded-b-[15px]'}`}>
          {message.attachments?.length ? (
            <div className="mb-2 space-y-1.5">
              {message.attachments.map((file) => (
                <div key={file.id} className="flex items-center gap-2 rounded-lg bg-white/15 px-2 py-1.5">
                  <FileText size={14} />
                  <span className="truncate text-xs font-semibold">{file.name}</span>
                  <span className="shrink-0 text-[10px] opacity-70">{formatSize(file.size)}</span>
                </div>
              ))}
            </div>
          ) : null}
          {message.content && <p className="whitespace-pre-wrap break-words text-base font-medium leading-6">{message.content}</p>}
          {isLastInGroup && (
            <div className="sunny-you-meta mt-1.5 flex items-center justify-end gap-1.5 text-[10px] font-medium text-white/75">
              <span>{formatTime(message.createdAt)}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`group flex w-full items-end gap-2.5 px-4 sm:px-6 lg:px-10 ${verticalSpacing} ${bottomSpacing} animate-in fade-in slide-in-from-bottom-1 duration-200`}>
      {/* Avatar sits beside the LAST bubble of a run, where the bubble tail points */}
      {isLastInGroup ? (
        <div className="mb-1 shrink-0"><SunnyLogo size="small" /></div>
      ) : (
        <div className="w-8 shrink-0" aria-hidden="true" />
      )}
      <div
        className={`sunny-bot-bubble relative max-w-[88%] border border-[#4A2A73]/55 bg-gradient-to-br from-[#25103F] to-[#25103F] px-4 py-2.5 text-white shadow-[0_5px_20px_rgba(0,0,0,0.10)] sm:max-w-[min(70%,42rem)] sm:px-5 ${isFirstInGroup ? 'rounded-t-[22px]' : 'rounded-t-[15px]'} ${isLastInGroup ? 'rounded-bl-md rounded-br-[22px]' : 'rounded-b-[15px]'}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={clearLongPress}
        onTouchMove={clearLongPress}
        onContextMenu={(event) => {
          event.preventDefault();
          clearLongPress();
          setMenuOpen(true);
        }}
      >
        <p className="whitespace-pre-wrap break-words text-base leading-6 text-white">{message.content}</p>
        {message.content && (canSpeak || onRetry) && (
          <div className="mt-2 flex items-center gap-2">
            {canSpeak && (
              <button type="button" onClick={toggleRead} aria-label={reading ? 'Stop reading' : 'Read aloud'} title={reading ? 'Stop reading' : 'Read aloud'} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#E9D5FF] hover:bg-white/20">
                {reading ? <Square size={14} /> : <Volume2 size={16} />}
              </button>
            )}
            {onRetry && (
              <button type="button" onClick={() => onRetry(message.id)} aria-label="Retry reply" title="Retry" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[#E9D5FF] hover:bg-white/20">
                <RotateCcw size={16} />
              </button>
            )}
          </div>
        )}
        <div className="mt-1 flex items-center justify-between gap-3 text-[10px] text-white/85">
          {isLastInGroup ? <span>{formatTime(message.createdAt)}</span> : <span />}
          <div className="flex items-center gap-1.5">
            {copied && <span className="text-[#B9A6E8]">Copied</span>}
            {saved && <span className="text-[#B9A6E8]">Saved to memory</span>}
            <button
              type="button"
              aria-label="Open message options"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white transition-colors hover:bg-[#381A60] hover:text-[#A78BFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A78BFA]/70 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
              title="Message options"
            >
              <MoreHorizontal size={16} />
            </button>
          </div>
        </div>

        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Close message options"
              className="fixed inset-0 z-20 cursor-default"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute bottom-10 right-2 z-30 min-w-48 rounded-xl border border-[#4A2A73] bg-[#1A0A2E] p-1.5 shadow-xl shadow-black/30">
              {onSaveAsMemory && (
                <button
                  type="button"
                  onClick={handleSaveMemory}
                  disabled={saved}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-white transition-colors hover:bg-[#381A60] hover:text-[#A78BFA] disabled:text-[#B9A6E8]"
                >
                  {saved ? <Check size={15} /> : <BookmarkPlus size={15} />}
                  <span>{saved ? 'Saved to memory' : 'Remember this'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleCopy}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-white transition-colors hover:bg-[#381A60] hover:text-[#A78BFA]"
              >
                <Copy size={15} />
                <span>Copy message</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// Memoization keeps older messages stable while the newest assistant message streams.
export const MessageBubble = React.memo(
  MessageBubbleBase,
  (prev, next) =>
    prev.message === next.message &&
    prev.onRetry === next.onRetry &&
    Boolean(prev.onSaveAsMemory) === Boolean(next.onSaveAsMemory) &&
    prev.isFirstInGroup === next.isFirstInGroup &&
    prev.isLastInGroup === next.isLastInGroup
);
