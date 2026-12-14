import { ChatMessage, StarterIntent } from '@/types/chat';
import { Memory } from '@/types/memory';
import { PersonalityTone } from '@/types/user';
import { cloudStorageService } from './cloudStorageService';
import { apiUrl } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { storageService } from './storageService';
import type { AutomaticMemoryCandidate } from './automaticMemory';
import { getVibeStarterText } from '@/lib/vibeStarterMessages';
import { NORMAL_CHAT_GREETING } from '@/lib/chatEntry';
import { createChatRequestBody } from '@/lib/chatRequest';
import { limitConversationHistory } from '@/lib/chatRequest';

const createInitialMessages = (): ChatMessage[] => [{
  id: `welcome-msg-${crypto.randomUUID()}`, sessionId: 'default-session', role: 'assistant',
  content: NORMAL_CHAT_GREETING, createdAt: new Date().toISOString(),
  deliveryStatus: 'sent', isDemoResponse: false,
}];

export interface SendMessageOptions {
  message: string;
  history: ChatMessage[];
  tone?: PersonalityTone;
  intent?: StarterIntent | null;
  preferredName?: string;
  memoryEnabled?: boolean;
  memories?: Memory[];
  sessionId?: string;
  files?: File[];
}

const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error(`Could not read ${file.name}.`));
      }
      let dataUrl = reader.result.trim();
      if (!dataUrl.startsWith('data:')) {
        const mime = file.type || 'application/octet-stream';
        dataUrl = `data:${mime};base64,${dataUrl}`;
      } else if (dataUrl.startsWith('data:;base64,')) {
        const mime = file.type || 'application/octet-stream';
        dataUrl = `data:${mime};base64,${dataUrl.slice('data:;base64,'.length)}`;
      }
      resolve(dataUrl);
    };
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });

export const chatService = {
  async getMessagesPage(
    sessionId: string = 'default-session',
    options: { before?: string; limit?: number } = {}
  ): Promise<{ messages: ChatMessage[]; hasMore: boolean }> {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      const page = await cloudStorageService.getChatMessagesPage(sessionId, options);
      return {
        messages: page.messages.length > 0 || options.before ? page.messages : createInitialMessages(),
        hasMore: page.hasMore,
      };
    }

    // Guest history remains local and small enough to read as a single stored array.
    const local = await storageService.getItem<ChatMessage[]>(`@sunny_guest_chat_messages_${sessionId}`, []);
    return { messages: local.length > 0 ? local : createInitialMessages(), hasMore: false };
  },

  async getMessages(sessionId: string = 'default-session'): Promise<ChatMessage[]> {
    const page = await this.getMessagesPage(sessionId, { limit: 100 });
    return page.messages;
  },

  async saveMessages(sessionId: string, messages: ChatMessage[]): Promise<void> {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      await cloudStorageService.saveChatMessages(sessionId, messages);
      return;
    }
    await storageService.setItem(`@sunny_guest_chat_messages_${sessionId}`, messages);
  },

  async appendMessage(
    sessionId: string,
    message: ChatMessage,
    currentMessages: ChatMessage[]
  ): Promise<void> {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      await cloudStorageService.appendChatMessage(sessionId, message);
      return;
    }
    // Guest chat is stored as one local JSON array, so keep that behavior.
    await storageService.setItem(`@sunny_guest_chat_messages_${sessionId}`, currentMessages);
  },

  async clearMessages(sessionId: string = 'default-session'): Promise<void> {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      await cloudStorageService.clearChatMessages(sessionId);
      return;
    }
    await storageService.removeItem(`@sunny_guest_chat_messages_${sessionId}`);
  },

  getStarterGreeting(intent: StarterIntent, _tone: PersonalityTone = 'adaptive'): string {
    return getVibeStarterText(intent);
  },

  async sendMessageToAI(options: SendMessageOptions, onChunk?: (chunk: string) => void): Promise<{
    text: string;
    memoriesUpdated: boolean;
    memoryUpdates: AutomaticMemoryCandidate[];
  }> {
    const {
      message, history, tone = 'adaptive', intent = null, preferredName,
      memoryEnabled = true, memories = [], sessionId = 'default-session', files = [],
    } = options;

    const controller = new AbortController();
    const timeoutMs = 120000;
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const formattedHistory = limitConversationHistory(
        history
          .filter((m) => m.deliveryStatus !== 'failed')
          .map((m) => ({ role: m.role, content: m.content })),
      );

      const { data: { session } } = await supabase.auth.getSession();
      const memoryPayloads = memoryEnabled && !session
        ? memories.map((m) => ({ id: m.id, memoryKey: m.memoryKey, title: m.title, content: m.content, category: m.category, expiresAt: m.expiresAt }))
        : [];

      const formData = new FormData();

      // 1. Add the main request payload as a JSON string in a field
      const requestBody = createChatRequestBody({
        message: message.trim(),
        history: formattedHistory,
        tone,
        intent,
        preferredName: preferredName?.trim() || undefined,
        memoryEnabled,
        memories: memoryPayloads,
        sessionId,
      });
      formData.append('request', JSON.stringify(requestBody));

      // 2. Append files as binary blobs
      files.forEach((file) => {
        formData.append('attachments', file, file.name);
      });

      const headers: Record<string, string> = { Accept: 'text/event-stream' };
      if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
      // Note: Do NOT set 'Content-Type' header manually when using FormData;
      // the browser will automatically set it to 'multipart/form-data' with the correct boundary.

      const requestStartedAt = Date.now();
      const response = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers,
        body: formData,
        signal: controller.signal,
      });
      const networkDurationMs = Date.now() - requestStartedAt;
      if (import.meta.env.DEV) {
        console.info('[chat-timing] client request received', {
          networkDurationMs,
          serverTiming: response.headers.get('Server-Timing'),
          historyMessagesSent: formattedHistory.length,
          attachmentCount: files.length,
        });
      }

      let data: any = null;
      if (response.headers.get('content-type')?.includes('text/event-stream')) {
        if (!response.ok || !response.body) {
          throw new Error(`Server responded with status ${response.status}`);
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let streamedText = '';
        let completed = false;
        const handleEvent = (block: string) => {
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of block.split(/\r?\n/)) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          if (dataLines.length === 0) return;
          let payload: any;
          try { payload = JSON.parse(dataLines.join('\n')); } catch { return; }
          if (eventName === 'chunk' && typeof payload.text === 'string') {
            streamedText += payload.text;
            onChunk?.(payload.text);
          } else if (eventName === 'complete') {
            data = payload;
            completed = true;
          } else if (eventName === 'error') {
            throw new Error(payload.error || 'Sunny’s reply was interrupted. Please tap Retry to try again.');
          }
        };
        try {
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const blocks = buffer.split(/\r?\n\r?\n/);
            buffer = blocks.pop() || '';
            for (const block of blocks) handleEvent(block);
          }
          buffer += decoder.decode();
          if (buffer.trim()) handleEvent(buffer);
        } finally {
          reader.releaseLock();
        }
        if (!completed || !data || !data.success || typeof data.text !== 'string') {
          throw new Error(streamedText
            ? 'Sunny’s reply was interrupted. Please tap Retry to try again.'
            : 'Received an incomplete response from Sunny AI.');
        }
      } else {
        data = await response.json().catch(() => null);
        if (!response.ok) throw new Error(data?.error || `Server responded with status ${response.status}`);
        if (!data || !data.success || typeof data.text !== 'string') throw new Error(data?.error || 'Received an invalid response format from Sunny AI.');
      }
      clearTimeout(timeoutId);

      const memoryUpdates = Array.isArray(data.memoryUpdates)
        ? data.memoryUpdates.filter((item: unknown): item is AutomaticMemoryCandidate =>
            Boolean(item) && typeof item === 'object' &&
            typeof (item as AutomaticMemoryCandidate).key === 'string' &&
            typeof (item as AutomaticMemoryCandidate).title === 'string' &&
            typeof (item as AutomaticMemoryCandidate).content === 'string' &&
            ['personal', 'relationships', 'events', 'ongoing', 'preferences'].includes((item as AutomaticMemoryCandidate).category))
        : [];

      return { text: data.text, memoriesUpdated: data.memoriesUpdated === true, memoryUpdates };
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      console.error('[sendMessageToAI] Error during AI chat completion:', err);
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new Error('Sunny took a bit too long to process your message and attachment. Please tap Retry to try again.');
      }
      if (err instanceof Error && err.message) {
        throw err;
      }
      throw new Error('Sunny had a brief connection stumble. Please tap Retry to try again.');
    }
  },
};
