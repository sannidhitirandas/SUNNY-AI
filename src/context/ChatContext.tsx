import { chatService } from '@/services/chatService';
import { audioService } from '@/services/audioService';
import { ChatMessage, StarterIntent } from '@/types/chat';
import { getIntentForPersonalityTone, getPersonalityToneForIntent } from '@/lib/chatIntent';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useMemories } from './MemoryContext';
import { usePreferences } from './PreferencesContext';
import {
  createVibeStarterMessage,
  nextVibeStarterTimestamp,
  normalizeHydratedVibeStarters,
} from '@/lib/vibeStarterMessages';
import {
  applyChatEntry,
  createNormalChatGreeting,
  type ChatEntrySource,
} from '@/lib/chatEntry';

interface ChatContextType {
  messages: ChatMessage[];
  isThinking: boolean;
  isLoadingOlderMessages: boolean;
  hasOlderMessages: boolean;
  loadOlderMessages: () => Promise<void>;
  lastError: string | null;
  activeIntent: StarterIntent;
  setActiveIntent: (intent: StarterIntent) => Promise<void>;
  sendMessage: (content: string, files?: File[]) => Promise<void>;
  retryMessage: (id: string) => Promise<void>;
  regenerateReply: (id: string) => Promise<void>;
  clearChat: () => Promise<void>;
  enterChat: (entry: ChatEntrySource) => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { preferences, updateTone } = usePreferences();
  const { memories, refreshMemories, applyAutomaticGuestMemories } = useMemories();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const olderMessagesCursorRef = useRef<string | undefined>(undefined);
  const [lastError, setLastError] = useState<string | null>(null);
  const activeIntent = getIntentForPersonalityTone(preferences.preferredTone);

  const setActiveIntent = async (intent: StarterIntent) => {
    await updateTone(getPersonalityToneForIntent(intent));
  };
  const loadRequestRef = useRef(0);
  const messagesRef = useRef<ChatMessage[]>([]);
  const hydratedRef = useRef(false);
  const hydrationPromiseRef = useRef<Promise<void> | null>(null);
  const starterPersistenceRef = useRef<Promise<void>>(Promise.resolve());

  const updateMessages = (nextMessages: ChatMessage[]) => {
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
  };

  const ensureMessagesHydrated = () => {
    if (hydratedRef.current) return Promise.resolve();
    if (hydrationPromiseRef.current) return hydrationPromiseRef.current;

    const requestId = ++loadRequestRef.current;
    const loading = chatService.getMessagesPage('default-session', { limit: 50 })
      .then((page) => {
        if (requestId !== loadRequestRef.current) return;
        const hydratedMessages = normalizeHydratedVibeStarters(page.messages);
        updateMessages(hydratedMessages);
        olderMessagesCursorRef.current = page.messages[0]?.createdAt;
        setHasOlderMessages(page.hasMore);
        hydratedRef.current = true;
      })
      .catch((error) => {
        console.warn('[ChatContext] Error loading cloud chat:', error);
      })
      .finally(() => {
        if (hydrationPromiseRef.current === loading) hydrationPromiseRef.current = null;
      });

    hydrationPromiseRef.current = loading;
    return loading;
  };

  useEffect(() => {
    let mounted = true;
    let currentUserId: string | undefined = undefined;

    const loadChatMessages = async () => {
      await ensureMessagesHydrated();
    };

    void loadChatMessages();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'TOKEN_REFRESHED') return;
      const newUserId = session?.user?.id;
      if (newUserId === currentUserId && hydratedRef.current) {
        return;
      }
      currentUserId = newUserId;
      loadRequestRef.current += 1;
      hydratedRef.current = false;
      hydrationPromiseRef.current = null;
      olderMessagesCursorRef.current = undefined;
      setHasOlderMessages(false);
      if (mounted) updateMessages([]);
      if (session?.user) {
        window.setTimeout(() => {
          if (mounted) void loadChatMessages();
        }, 0);
      } else if (mounted) {
        setLastError(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const loadOlderMessages = async () => {
    const cursor = olderMessagesCursorRef.current;
    if (!cursor || !hasOlderMessages || isLoadingOlderMessages) return;

    setIsLoadingOlderMessages(true);
    try {
      const page = await chatService.getMessagesPage('default-session', { before: cursor, limit: 50 });
      if (page.messages.length === 0) {
        setHasOlderMessages(false);
        return;
      }

      const existingIds = new Set(messagesRef.current.map((message) => message.id));
      const older = page.messages.filter((message) => !existingIds.has(message.id));
      if (older.length > 0) {
        updateMessages([...older, ...messagesRef.current]);
        olderMessagesCursorRef.current = page.messages[0].createdAt;
      }
      setHasOlderMessages(page.hasMore);
    } catch (error) {
      console.warn('[ChatContext] Could not load older messages:', error);
    } finally {
      setIsLoadingOlderMessages(false);
    }
  };

  const enterChat = async (entry: ChatEntrySource) => {
    await ensureMessagesHydrated();
    const entryStarter = entry.source === 'vibe'
      ? createVibeStarterMessage(
          entry.selectedVibe,
          `starter-${entry.selectedVibe}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          nextVibeStarterTimestamp(messagesRef.current)
        )
      : createNormalChatGreeting(
          `starter-normal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          nextVibeStarterTimestamp(messagesRef.current)
        );
    if (entry.source === 'vibe') {
      await setActiveIntent(entry.selectedVibe);
    }

    const { messages: updated, changed } = applyChatEntry(
      messagesRef.current,
      entry,
      entryStarter
    );
    if (!changed) return;
    updateMessages(updated);

    if (!hydratedRef.current) return;

    const persistence = starterPersistenceRef.current.then(async () => {
      await chatService.saveMessages('default-session', updated);
    });
    starterPersistenceRef.current = persistence.catch((error) => {
      console.warn('[ChatContext] Could not persist selected vibe starter:', error);
    });
    await starterPersistenceRef.current;
  };

  const sendMessage = async (content: string, files: File[] = []) => {
    if (!content.trim() && files.length === 0) return;

    setLastError(null);
    void audioService.play('send');

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sessionId: 'default-session',
      role: 'user',
      content: content.trim(),
      createdAt: new Date().toISOString(),
      deliveryStatus: 'sent',
      attachments: files.map((file, index) => ({ id: `attachment-${Date.now()}-${index}`, name: file.name, type: file.type || 'application/octet-stream', size: file.size })),
    };

    // Show the user's bubble immediately.
    const updatedWithUser = [...messagesRef.current, userMessage];
    updateMessages(updatedWithUser);
    setIsThinking(true);

    // Save the user's message in the background so the AI request starts right
    // away instead of waiting on a database round trip.
    let userMessagePersisted = false;
    const userPersist = chatService
      .appendMessage('default-session', userMessage, updatedWithUser)
      .then(() => {
        userMessagePersisted = true;
      });
    userPersist.catch(() => undefined); // handled below; avoids unhandled-rejection noise

    let frame: number | null = null;

    try {
      const assistantMessageId = `ai-${Date.now()}`;
      const assistantCreatedAt = new Date().toISOString();
      let streamedContent = '';

      // Render streamed text at most once per animation frame.
      const flushStream = () => {
        frame = null;
        const streamingMessage: ChatMessage = {
          id: assistantMessageId,
          sessionId: 'default-session',
          role: 'assistant',
          content: streamedContent,
          createdAt: assistantCreatedAt,
          deliveryStatus: 'sent',
          isDemoResponse: false,
        };
        updateMessages([...updatedWithUser, streamingMessage]);
      };

      const aiResult = await chatService.sendMessageToAI({
        message: content.trim(),
        files,
        history: updatedWithUser,
        tone: preferences.preferredTone,
        intent: activeIntent,
        preferredName: preferences.preferredName,
        memoryEnabled: preferences.memoryEnabled,
        memories: preferences.memoryEnabled ? memories : [],
        sessionId: 'default-session',
      }, (chunk) => {
        streamedContent += chunk;
        if (frame === null) frame = requestAnimationFrame(flushStream);
      });

      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }

      // Keep ordering correct: the user's message must be stored before the reply.
      await userPersist;

      if (aiResult.memoriesUpdated) {
        try {
          await refreshMemories();
        } catch (memoryError) {
          console.warn('[ChatContext] Could not refresh saved memories:', memoryError);
        }
      } else if (aiResult.memoryUpdates.length > 0) {
        try {
          await applyAutomaticGuestMemories(aiResult.memoryUpdates, 'default-session');
        } catch (memoryError) {
          console.warn('[ChatContext] Could not save guest memories:', memoryError);
        }
      }

      const aiMessage: ChatMessage = {
        id: assistantMessageId,
        sessionId: 'default-session',
        role: 'assistant',
        content: aiResult.text,
        createdAt: assistantCreatedAt,
        deliveryStatus: 'sent',
        isDemoResponse: false,
      };

      const finalMessages = [...updatedWithUser, aiMessage];
      updateMessages(finalMessages);
      setIsThinking(false); // unlock the composer before the final DB write finishes
      void audioService.play('receive');
      await chatService.appendMessage('default-session', aiMessage, finalMessages);
    } catch (err: any) {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      console.error('[ChatContext] Error sending message:', err);
      const errorMsg = err?.message || 'Failed to connect to Sunny. Please check your connection and tap retry.';
      setLastError(errorMsg);
      void audioService.play('error');
      updateMessages(updatedWithUser);

      await userPersist.catch(() => undefined);
      if (!userMessagePersisted) {
        try {
          await chatService.saveMessages('default-session', updatedWithUser);
        } catch (saveError) {
          console.error('[ChatContext] Error saving user message:', saveError);
        }
      }
    } finally {
      setIsThinking(false);
    }
  };

  const retryMessage = async (id: string) => {
    const target = messages.find((m) => m.id === id);
    if (!target) return;

    const filtered = messages.filter((m) => m.id !== id);
    updateMessages(filtered);
    await sendMessage(target.content);
  };

  // Ask again for the latest reply: drop the question and answer, then resend the question.
  const regenerateReply = async (id: string) => {
    const list = messagesRef.current;
    const index = list.findIndex((m) => m.id === id);
    const question = list[index - 1];
    if (isThinking || question?.role !== 'user') return;
    updateMessages(list.slice(0, index - 1));
    await sendMessage(question.content);
  };

  const clearChat = async () => {
    await chatService.clearMessages('default-session');
    const fresh = await chatService.getMessagesPage('default-session', { limit: 50 });
    updateMessages(normalizeHydratedVibeStarters(fresh.messages));
    olderMessagesCursorRef.current = fresh.messages[0]?.createdAt;
    setHasOlderMessages(fresh.hasMore);
    setLastError(null);
  };

  return (
    <ChatContext.Provider
      value={{
        messages,
        isThinking,
        isLoadingOlderMessages,
        hasOlderMessages,
        loadOlderMessages,
        lastError,
        activeIntent,
        setActiveIntent,
        sendMessage,
        retryMessage,
        regenerateReply,
        clearChat,
        enterChat,
      }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
