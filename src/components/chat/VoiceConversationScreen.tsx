import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react';
import type { ChatMessage } from '@/types/chat';

interface SpeechRecognitionAlternativeLike { transcript: string }
interface SpeechRecognitionResultLike { isFinal: boolean; 0: SpeechRecognitionAlternativeLike }
interface SpeechRecognitionEventLike { results: ArrayLike<SpeechRecognitionResultLike> }
interface SpeechRecognitionErrorLike { error: string }
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface VoiceConversationScreenProps {
  messages: ChatMessage[];
  isThinking: boolean;
  sendMessage: (content: string) => Promise<void>;
  onClose: () => void;
}

export const VoiceConversationScreen: React.FC<VoiceConversationScreenProps> = ({
  messages, isThinking, sendMessage, onClose,
}) => {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baselineAssistantIdRef = useRef(messages.filter((m) => m.role === 'assistant').slice(-1)[0]?.id);
  const submittedRef = useRef(false);
  const finalSubmissionRef = useRef(false);
  const mountedRef = useRef(true);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const startListening = useCallback(() => {
    setError('');
    setTranscript('');
    finalSubmissionRef.current = false;
    const speechWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setError('Voice input is not supported in this browser. Try Chrome on Android or desktop.');
      return;
    }
    try {
      const recognition = new Recognition();
      recognition.lang = navigator.language || 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let interim = '';
        let finalText = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result.isFinal) finalText += result[0].transcript;
          else interim += result[0].transcript;
        }
        setTranscript(finalText || interim);
        if (finalText.trim() && !finalSubmissionRef.current) {
          finalSubmissionRef.current = true;
          setListening(false);
          submittedRef.current = true;
          baselineAssistantIdRef.current = messages.filter((m) => m.role === 'assistant').slice(-1)[0]?.id;
          void sendMessage(finalText.trim());
        }
      };
      recognition.onerror = (event) => {
        setListening(false);
        if (event.error !== 'aborted' && event.error !== 'no-speech') {
          setError(event.error === 'not-allowed'
            ? 'Microphone permission was denied. Allow microphone access and try again.'
            : 'The microphone stopped unexpectedly. Tap the mic to try again.');
        }
      };
      recognition.onend = () => {
        if (mountedRef.current) setListening(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setError('Could not start the microphone. Check permission and try again.');
    }
  }, [messages, sendMessage]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      recognitionRef.current?.abort();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!submittedRef.current || isThinking) return;
    const latest = messages.filter((m) => m.role === 'assistant').slice(-1)[0];
    if (!latest || latest.id === baselineAssistantIdRef.current) return;
    submittedRef.current = false;
    baselineAssistantIdRef.current = latest.id;
    if (!autoSpeak || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(latest.content.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D\u20E3]/gu, ''));
    utterance.rate = 1;
    utterance.pitch = 1.04;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [messages, isThinking, autoSpeak]);

  const close = () => {
    recognitionRef.current?.abort();
    stopSpeaking();
    onClose();
  };

  const status = isThinking ? 'Thinking…' : speaking ? 'Speaking…' : listening ? 'Listening…' : 'Tap the mic to talk';
  const active = isThinking || speaking || listening;

  return (
    <section className="sunny-voice-screen fixed inset-0 z-[100] flex min-h-0 flex-col overflow-hidden text-white" role="dialog" aria-modal="true" aria-label="Voice conversation with Sunny">
      <style>{`
        .sunny-voice-screen { background:radial-gradient(ellipse at 50% 40%,#3B1766 0%,#25103F 38%,#12051F 80%); }
        .sunny-glass { display:flex; flex-shrink:0; align-items:center; justify-content:center; border-radius:9999px; border:1px solid rgba(233,213,255,.2); background:linear-gradient(145deg,rgba(255,255,255,.14),rgba(255,255,255,.04)); box-shadow:inset 0 1px 8px rgba(255,255,255,.12); backdrop-filter:blur(14px); }
        .sunny-halo { position:absolute; inset:0; background:rgba(139,92,246,.16); border-radius:44% 56% 52% 48% / 52% 45% 55% 48%; }
        .sunny-pearl { position:relative; width:11rem; height:11rem; border-radius:9999px; border:7px solid rgba(233,213,255,.14); background-clip:padding-box; background-image:radial-gradient(circle at 36% 24%,#fff 0 6%,transparent 30%),radial-gradient(circle at 20% 70%,#67E8F9 0%,transparent 45%),radial-gradient(circle at 82% 62%,#F472B6 0%,transparent 48%),radial-gradient(circle at 55% 95%,#FDE9B8 0%,transparent 35%),linear-gradient(160deg,#F5D0FE,#A78BFA 55%,#7C3AED); box-shadow:0 0 45px rgba(196,181,253,.45),inset 0 0 28px rgba(255,255,255,.65); }
        .is-active .sunny-pearl { animation:sunny-breathe 2s ease-in-out infinite; }
        .is-active .sunny-halo { animation:sunny-morph 5s linear infinite; }
        @keyframes sunny-breathe { 50% { transform:scale(1.06); } }
        @keyframes sunny-morph { to { transform:rotate(360deg); } }
        .sunny-voice-screen button:focus-visible { outline:2px solid #DDD6FE; outline-offset:4px; }
        @media (prefers-reduced-motion:reduce) { .is-active .sunny-pearl,.is-active .sunny-halo { animation:none; } }
      `}</style>
      <header className="flex items-center justify-between px-6 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <button type="button" onClick={close} className="sunny-glass h-12 w-12" aria-label="Back to chat"><ArrowLeft size={20}/></button>
        <button type="button" onClick={() => { if (autoSpeak) stopSpeaking(); setAutoSpeak((value) => !value); }} className="sunny-glass h-12 w-12" aria-label={autoSpeak ? 'Turn off voice replies' : 'Turn on voice replies'}>{autoSpeak ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button>
      </header>
      <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-8 text-center">
        <p className="mt-6 text-base text-white/90" aria-live="polite">{status}</p>
        <div className={`relative my-auto flex h-64 w-64 shrink-0 items-center justify-center ${active ? 'is-active' : ''}`} aria-hidden="true">
          <div className="sunny-halo"/>
          <div className="sunny-pearl"/>
        </div>
        <p className="mb-8 max-w-xs text-lg leading-relaxed text-[#D6C2F2]" role={error ? 'alert' : undefined}>{error || transcript || 'Talk to me about anything. I’m here to listen.'}</p>
      </div>
      <div className="flex items-center justify-center gap-10 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={close} className="sunny-glass h-12 w-12" aria-label="Open chat"><MessageCircle size={20}/></button>
        <div className="sunny-glass h-[92px] w-[92px]">
          <button type="button" disabled={isThinking} onClick={listening ? stopListening : () => { stopSpeaking(); startListening(); }} className={`sunny-glass h-[68px] w-[68px] disabled:opacity-50 ${listening ? '!bg-none !bg-[#E9D5FF] text-[#32105F]' : ''}`} aria-label={listening ? 'Stop listening' : 'Start speaking'}>{listening ? <MicOff size={28}/> : <Mic size={28}/>}</button>
        </div>
        <button type="button" onClick={listening || speaking ? () => { recognitionRef.current?.abort(); setListening(false); stopSpeaking(); } : close} className="sunny-glass h-12 w-12" aria-label={listening || speaking ? 'Stop audio' : 'End voice conversation'}><X size={21}/></button>
      </div>
    </section>
  );
};
